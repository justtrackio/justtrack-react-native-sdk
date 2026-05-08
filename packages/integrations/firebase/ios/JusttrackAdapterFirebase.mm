#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>
#ifdef RCT_NEW_ARCH_ENABLED
#import <JusttrackAdapterFirebaseSpec/JusttrackAdapterFirebaseSpec.h>
#endif

@interface RCT_EXTERN_MODULE(JusttrackAdapterFirebase, NSObject)
RCT_EXTERN_METHOD(registerAdapter: 
(RCTPromiseResolveBlock)resolve
    reject: (RCTPromiseRejectBlock)reject)
@end

#ifdef RCT_NEW_ARCH_ENABLED
@interface JusttrackAdapterFirebase () <NativeJusttrackAdapterFirebaseSpec>
@end

@implementation JusttrackAdapterFirebase (Turbo)
- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
  (const facebook::react::ObjCTurboModule::InitParams &)params {
  return std::make_shared<facebook::react::NativeJusttrackAdapterFirebaseSpecJSI>(params);
}
@end
#endif