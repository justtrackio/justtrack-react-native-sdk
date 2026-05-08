#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>
#ifdef RCT_NEW_ARCH_ENABLED
#import <JusttrackAdapterIronsourceSpec/JusttrackAdapterIronsourceSpec.h>
#endif

@interface RCT_EXTERN_MODULE(JusttrackAdapterIronsource, NSObject)
RCT_EXTERN_METHOD(registerAdapter:
(nullable NSString *)customUserId
  resolve: (RCTPromiseResolveBlock)resolve
  reject: (RCTPromiseRejectBlock)reject)
@end

#ifdef RCT_NEW_ARCH_ENABLED
@interface JusttrackAdapterIronsource() <NativeJusttrackAdapterIronsourceSpec>
@end

@implementation JusttrackAdapterIronsource (Turbo)
- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
  (const facebook::react::ObjCTurboModule::InitParams &)params {
  return std::make_shared<facebook::react::NativeJusttrackAdapterIronsourceSpecJSI>(params);
}
@end
#endif