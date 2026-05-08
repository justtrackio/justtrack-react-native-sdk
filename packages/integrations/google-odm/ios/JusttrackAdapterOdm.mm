#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>
#ifdef RCT_NEW_ARCH_ENABLED
#import <JusttrackAdapterGoogleOdmSpec/JusttrackAdapterGoogleOdmSpec.h>
#endif

@interface RCT_EXTERN_MODULE(JusttrackAdapterGoogleOdm, NSObject)
RCT_EXTERN_METHOD(registerAdapter:
(RCTPromiseResolveBlock)resolve
        reject: (RCTPromiseRejectBlock)reject)
@end

#ifdef RCT_NEW_ARCH_ENABLED
@interface JusttrackAdapterGoogleOdm() <NativeJusttrackAdapterGoogleOdmSpec>
@end

@implementation JusttrackAdapterGoogleOdm (Turbo)
- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
  (const facebook::react::ObjCTurboModule::InitParams &)params {
  return std::make_shared<facebook::react::NativeJusttrackAdapterGoogleOdmSpecJSI>(params);
}
@end
#endif
