#import <React/RCTBridgeModule.h>
#import <StoreKit/StoreKit.h>

@interface ExampleAppInfo : NSObject <RCTBridgeModule>
@end

@implementation ExampleAppInfo

RCT_EXPORT_MODULE();

RCT_REMAP_METHOD(getVersionInfo,
                 resolver:(RCTPromiseResolveBlock)resolve
                 rejecter:(RCTPromiseRejectBlock)reject)
{
  @try {
    NSBundle *bundle = [NSBundle mainBundle];
    NSString *versionName = [bundle objectForInfoDictionaryKey:@"CFBundleShortVersionString"] ?: @"";
    NSString *versionCode = [bundle objectForInfoDictionaryKey:@"CFBundleVersion"] ?: @"";
    NSString *packageName = [bundle bundleIdentifier] ?: @"";
    resolve(@{ @"versionName": versionName, @"versionCode": versionCode, @"packageName": packageName });
  } @catch (NSException *exception) {
    reject(@"APP_INFO_ERROR", @"Failed to fetch version info", nil);
  }
}

@end

@interface StoreKit1Purchase : NSObject <RCTBridgeModule, SKProductsRequestDelegate, SKPaymentTransactionObserver>
@property(nonatomic, strong) SKProductsRequest *productsRequest;
@property(nonatomic, copy) NSString *requestedProductIdentifier;
@property(nonatomic, copy) RCTPromiseResolveBlock purchaseResolve;
@property(nonatomic, copy) RCTPromiseRejectBlock purchaseReject;
@end

@implementation StoreKit1Purchase

RCT_EXPORT_MODULE();

+ (BOOL)requiresMainQueueSetup
{
  return YES;
}

- (instancetype)init
{
  self = [super init];
  if (self) {
    [[SKPaymentQueue defaultQueue] addTransactionObserver:self];
  }
  return self;
}

- (void)dealloc
{
  [self.productsRequest cancel];
  [[SKPaymentQueue defaultQueue] removeTransactionObserver:self];
}

RCT_REMAP_METHOD(requestPurchase,
                 productIdentifier:(NSString *)productIdentifier
                 resolver:(RCTPromiseResolveBlock)resolve
                 rejecter:(RCTPromiseRejectBlock)reject)
{
  dispatch_async(dispatch_get_main_queue(), ^{
    if (self.purchaseResolve != nil || self.productsRequest != nil) {
      reject(@"STOREKIT1_PURCHASE_IN_PROGRESS", @"Another StoreKit 1 purchase is already in progress.", nil);
      return;
    }
    if (![SKPaymentQueue canMakePayments]) {
      reject(@"STOREKIT1_PAYMENTS_DISABLED", @"StoreKit payments are disabled on this device.", nil);
      return;
    }

    self.requestedProductIdentifier = productIdentifier;
    self.purchaseResolve = resolve;
    self.purchaseReject = reject;
    self.productsRequest = [[SKProductsRequest alloc] initWithProductIdentifiers:[NSSet setWithObject:productIdentifier]];
    self.productsRequest.delegate = self;
    [self.productsRequest start];
  });
}

RCT_REMAP_METHOD(finishTransaction,
                 transactionIdentifier:(NSString *)transactionIdentifier
                 productIdentifier:(NSString *)productIdentifier
                 finishResolver:(RCTPromiseResolveBlock)resolve
                 finishRejecter:(RCTPromiseRejectBlock)reject)
{
  dispatch_async(dispatch_get_main_queue(), ^{
    SKPaymentTransaction *matchingTransaction = nil;
    for (SKPaymentTransaction *transaction in [SKPaymentQueue defaultQueue].transactions) {
      BOOL identifierMatches = transactionIdentifier.length > 0 &&
        [transaction.transactionIdentifier isEqualToString:transactionIdentifier];
      BOOL productMatches = productIdentifier.length > 0 &&
        [transaction.payment.productIdentifier isEqualToString:productIdentifier];
      if (identifierMatches || productMatches) {
        matchingTransaction = transaction;
        break;
      }
    }

    if (matchingTransaction == nil) {
      reject(@"STOREKIT1_TRANSACTION_NOT_FOUND", @"Unable to find the StoreKit 1 transaction to finish.", nil);
      return;
    }

    [[SKPaymentQueue defaultQueue] finishTransaction:matchingTransaction];
    resolve(nil);
  });
}

- (void)productsRequest:(SKProductsRequest *)request didReceiveResponse:(SKProductsResponse *)response
{
  self.productsRequest = nil;
  SKProduct *product = response.products.firstObject;
  if (product == nil) {
    RCTPromiseRejectBlock reject = self.purchaseReject;
    [self clearPendingPurchase];
    if (reject != nil) {
      reject(@"STOREKIT1_PRODUCT_NOT_FOUND", @"StoreKit 1 could not find the requested product.", nil);
    }
    return;
  }

  SKPayment *payment = [SKPayment paymentWithProduct:product];
  [[SKPaymentQueue defaultQueue] addPayment:payment];
}

- (void)request:(SKRequest *)request didFailWithError:(NSError *)error
{
  RCTPromiseRejectBlock reject = self.purchaseReject;
  [self clearPendingPurchase];
  if (reject != nil) {
    reject(@"STOREKIT1_PRODUCT_REQUEST_FAILED", error.localizedDescription, error);
  }
}

- (void)paymentQueue:(SKPaymentQueue *)queue updatedTransactions:(NSArray<SKPaymentTransaction *> *)transactions
{
  for (SKPaymentTransaction *transaction in transactions) {
    if (![transaction.payment.productIdentifier isEqualToString:self.requestedProductIdentifier]) {
      continue;
    }

    switch (transaction.transactionState) {
      case SKPaymentTransactionStatePurchased: {
        RCTPromiseResolveBlock resolve = self.purchaseResolve;
        NSString *productIdentifier = transaction.payment.productIdentifier ?: @"";
        NSString *transactionIdentifier = transaction.transactionIdentifier ?: @"";
        NSInteger quantity = transaction.payment.quantity;
        [self clearPendingPurchase];
        if (resolve != nil) {
          resolve(@{
            @"productId": productIdentifier,
            @"transactionId": transactionIdentifier,
            @"quantity": @(quantity)
          });
        }
        break;
      }
      case SKPaymentTransactionStateFailed: {
        NSError *error = transaction.error;
        RCTPromiseRejectBlock reject = self.purchaseReject;
        [self clearPendingPurchase];
        [queue finishTransaction:transaction];
        if (reject != nil) {
          NSString *code = error.code == SKErrorPaymentCancelled
            ? @"STOREKIT1_PAYMENT_CANCELLED"
            : @"STOREKIT1_PAYMENT_FAILED";
          reject(code, error.localizedDescription ?: @"StoreKit 1 purchase failed.", error);
        }
        break;
      }
      case SKPaymentTransactionStatePurchasing:
      case SKPaymentTransactionStateDeferred:
      case SKPaymentTransactionStateRestored:
        break;
    }
  }
}

- (void)clearPendingPurchase
{
  [self.productsRequest cancel];
  self.productsRequest = nil;
  self.requestedProductIdentifier = nil;
  self.purchaseResolve = nil;
  self.purchaseReject = nil;
}

@end
