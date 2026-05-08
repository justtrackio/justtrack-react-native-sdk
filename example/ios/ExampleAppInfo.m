#import <React/RCTBridgeModule.h>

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
