import { rethrowNativeError } from './ErrorHandling';
import JustTrackSdkInternalBridge from './native';
import { Platform } from 'react-native';
import { Money } from './index';

/**
 * The class that encapsulate all required fields for forwarding Android transaction.
 */
export class AndroidTransaction {
  /**
   * The token of the transaction
   */
  token: string;
  /**
   * The amount of revenue generated from this purchase.
   */
  money: Money;
  /**
   * Type of product.
   */
  productType: ProductType;

  /**
   * Creates an instance of AndroidTransaction.
   * @param token The token of the transaction.
   * @param money The amount of revenue generated from this purchase.
   * @param productType The type of product.
   */
  constructor(token: string, money: Money, productType: ProductType) {
    this.token = token;
    this.money = money;
    this.productType = productType;
  }
}

/**
 * Type of the product being purchased.
 * INAPP is for consumable and non-consumable product.
 * SUBS is for subscription product.
 */
export enum ProductType {
  INAPP = 'INAPP',
  SUBS = 'SUBS',
}

/**
 * The class that encapsulate all required fields for forwarding Android transaction.
 */
export class IOSTransaction {
  /**
   * The id of the transaction
   */
  transactionId: string;
  /**
   * The amount of product purchased.
   */
  quantity: number;

  /**
   * Creates an instance of IOSTransaction.
   * @param transactionId The id of the transaction.
   * @param quantity quantity of product purchased.
   */
  constructor(transactionId: string, quantity: number) {
    this.transactionId = transactionId;
    this.quantity = quantity;
  }
}

/**
 * Forward an IAP transaction to the justtrack backend. The backend will validate the purchase
 * and display the generated revenue for your app.
 *
 * For iOS: Forwards StoreKit 2 transaction id, product id and quantity for in-app purchases and subscriptions from your iOS app to the justtrack backend.
 * Available starting with iOS 15.
 *
 * @param productId Product identifier.
 * @param androidTransactionData transaction data for forwarding Android transaction.
 * @param iosTransactionData transaction data for forwarding iOS transaction.
 * @returns A promise which is resolved once the SDK handles the transaction.
 */
export async function forwardTransaction(
  productId: string,
  transaction: AndroidTransaction | IOSTransaction,
): Promise<void> {
  try {
    if (Platform.OS === 'ios') {
      if (transaction instanceof AndroidTransaction) {
        throw new Error('IOSTransaction is required for forwarding iOS trasaction');
      }

      return await JustTrackSdkInternalBridge.forwardTransaction(
        productId,
        transaction.transactionId,
        transaction.quantity.toString(),
        null,
        null,
        null,
        null,
      );
    } else {
      if (transaction instanceof IOSTransaction) {
        throw new Error('AndroidTransaction is required for forwarding Android trasaction');
      }

      return await JustTrackSdkInternalBridge.forwardTransaction(
        productId,
        null,
        null,
        transaction.token,
        transaction.money.value.toString(),
        transaction.money.currency,
        transaction.productType,
      );
    }
  } catch (nativeError) {
    rethrowNativeError(nativeError, 'forwardTransaction');
  }
}
