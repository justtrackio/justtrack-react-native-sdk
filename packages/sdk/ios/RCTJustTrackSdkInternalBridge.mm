#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>
#import <JustTrackSDK/JustTrackSDK.h>
#import <JustTrackReactNativeSDK-Swift.h>

#import "RCTJustTrackSdkInternalBridge.h"

#ifdef RCT_NEW_ARCH_ENABLED
#import <JustTrackSdkInternalSpec/JustTrackSdkInternalSpec.h>
#endif

@interface RCT_EXTERN_MODULE(RCTJustTrackSdkInternalBridge, RCTJustTrackSdkInternalBridgeBase)
RCT_EXTERN_METHOD(initSdk:
(nonnull NSString *)apiToken
        applicationId:(nullable NSString *)applicationId
        applicationVersionName:(nullable NSString *)applicationVersionName
        applicationVersionCode:(nullable NSString *)applicationVersionCode
        trackingId:(nullable NSString *)trackingId
        trackingProvider:(nullable NSString *)trackingProvider
        inactivityTimeFrame:(double)inactivityTimeFrame
        reAttributionTimeFrame:(double)reAttributionTimeFrame
        reFetchReAttributionDelaySeconds:(double)reFetchReAttributionDelaySeconds
        userId:(nullable NSString *)userId
        automaticInAppPurchaseTracking:(BOOL)automaticInAppPurchaseTracking
        manualStart:(BOOL)manualStart
        loggingEnabled:(BOOL)loggingEnabled
        serverUrl:(nullable NSString *)serverUrl
        enableConnectionTracking:(BOOL)enableConnectionTracking
        resolve:(RCTPromiseResolveBlock)resolve
        reject:(RCTPromiseRejectBlock)reject
)

RCT_EXTERN_METHOD(start:
(RCTPromiseResolveBlock)resolve
        reject:(RCTPromiseRejectBlock)reject
)

RCT_EXTERN_METHOD(stop:
(RCTPromiseResolveBlock)resolve
        reject:(RCTPromiseRejectBlock)reject
)

RCT_EXTERN_METHOD(anonymize:
(RCTPromiseResolveBlock)resolve
        reject:(RCTPromiseRejectBlock)reject
)

RCT_EXTERN_METHOD(isRunning:
(RCTPromiseResolveBlock)resolve
        reject:(RCTPromiseRejectBlock)reject
)

RCT_EXTERN_METHOD(getAttribution:
(RCTPromiseResolveBlock)resolve
        reject:(RCTPromiseRejectBlock)reject
)

RCT_EXTERN_METHOD(getInstallInstanceId:
(RCTPromiseResolveBlock)resolve
        reject:(RCTPromiseRejectBlock)reject
)

RCT_EXTERN_METHOD(publishEvent:(nonnull NSString *)eventName
        dimensions:(nonnull NSDictionary *)dimensions
        value:(double)value
        unit:(nullable NSString *)unit
        currency:(nullable NSString *)currency
        resolve:(RCTPromiseResolveBlock)resolve
        reject:(RCTPromiseRejectBlock)reject
)

RCT_EXTERN_METHOD(forwardAdImpression:(nonnull NSString *)adFormatName
        sdkName:(nonnull NSString *)sdkName
        network:(nullable NSString *)network
        placement:(nullable NSString *)placement
        testGroup:(nullable NSString *)testGroup
        segmentName:(nullable NSString *)segmentName
        instanceName:(nullable NSString *)instanceName
        bundleId:(nullable NSString *)bundleId
        value:(double)value
        currency:(nullable NSString *)currency
        resolve:(RCTPromiseResolveBlock)resolve
        reject:(RCTPromiseRejectBlock)reject
)

RCT_EXTERN_METHOD(getAdvertiserIdInfo:
(RCTPromiseResolveBlock)resolve
        reject:(RCTPromiseRejectBlock)reject
)

RCT_EXTERN_METHOD(setAutomaticInAppPurchaseTracking:(BOOL)automaticInAppPurchaseTracking
        resolve:(RCTPromiseResolveBlock)resolve
        reject:(RCTPromiseRejectBlock)reject
)

RCT_EXTERN_METHOD(setUserId:
(nonnull NSString *)userId
        resolve:(RCTPromiseResolveBlock)resolve
        reject:(RCTPromiseRejectBlock)reject
)

RCT_EXTERN_METHOD(setFirebaseAppInstanceId:
(nonnull NSString *) firebaseAppInstanceId
        resolve:(RCTPromiseResolveBlock)resolve
        reject:(RCTPromiseRejectBlock)reject
)

RCT_EXTERN_METHOD(setGlobalDimension0:
(nullable NSString *)value
        resolve:(RCTPromiseResolveBlock)resolve
        reject:(RCTPromiseRejectBlock)reject
)

RCT_EXTERN_METHOD(setGlobalDimension1:
(nullable NSString *)value
        resolve:(RCTPromiseResolveBlock)resolve
        reject:(RCTPromiseRejectBlock)reject
)

RCT_EXTERN_METHOD(setGlobalDimension2:
(nullable NSString *)value
        resolve:(RCTPromiseResolveBlock)resolve
        reject:(RCTPromiseRejectBlock)reject
)

RCT_EXTERN_METHOD(getRetargetingParameters:
(RCTPromiseResolveBlock)resolve
        reject:(RCTPromiseRejectBlock)reject
)

RCT_EXTERN_METHOD(getPreliminaryRetargetingParameters:
(RCTPromiseResolveBlock)resolve
        reject:(RCTPromiseRejectBlock)reject
)

RCT_EXTERN_METHOD(setExperimentVariant:
(nonnull NSString *)experiment
        variant:(nonnull NSString *)variant
        tags:(nullable NSArray<NSString *> *)tags
        happenedAtMs:(double)happenedAtMs
        resolve:(RCTPromiseResolveBlock)resolve
        reject:(RCTPromiseRejectBlock)reject
)

RCT_EXTERN_METHOD(forwardTransaction:
(nonnull NSString *)productId
        iOSTransactionId:(nullable NSString *)iOSTransactionId
        iOSQuantity:(nullable NSString *)iOSQuantity
        androidToken:(nullable NSString *)androidToken
        androidValue:(nullable NSString *)androidValue
        androidCurrency:(nullable NSString *)androidCurrency
        androidProductType:(nullable NSString *)androidProductType
        resolve:(RCTPromiseResolveBlock)resolve
        reject:(RCTPromiseRejectBlock)reject
)

RCT_EXTERN_METHOD(remoteConfigFetch:
(RCTPromiseResolveBlock)resolve
        reject:(RCTPromiseRejectBlock)reject
)

RCT_EXTERN_METHOD(remoteConfigActivate:
(nonnull NSArray<NSString *> *)experimentIds
        resolve:(RCTPromiseResolveBlock)resolve
        reject:(RCTPromiseRejectBlock)reject
)

RCT_EXTERN_METHOD(remoteConfigFetchAndActivate:
(RCTPromiseResolveBlock)resolve
        reject:(RCTPromiseRejectBlock)reject
)

RCT_EXTERN__BLOCKING_SYNCHRONOUS_METHOD(remoteConfigSetConfig:(double)minFetchIntervalInSeconds)
RCT_EXTERN__BLOCKING_SYNCHRONOUS_METHOD(remoteConfigGetAll)

RCT_EXTERN__BLOCKING_SYNCHRONOUS_METHOD(remoteConfigGetAssignment:(nonnull NSString *)configKey)

RCT_EXTERN__BLOCKING_SYNCHRONOUS_METHOD(remoteConfigGetString:(nonnull NSString *)configKey)

RCT_EXTERN__BLOCKING_SYNCHRONOUS_METHOD(remoteConfigGetBoolean:(nonnull NSString *)configKey)

RCT_EXTERN__BLOCKING_SYNCHRONOUS_METHOD(remoteConfigGetNumber:(nonnull NSString *)configKey)

@end

#ifdef RCT_NEW_ARCH_ENABLED
@interface RCTJustTrackSdkInternalBridge () <NativeJustTrackSdkInternalBridgeSpec>

@end
#endif

@implementation RCTJustTrackSdkInternalBridge

#ifdef RCT_NEW_ARCH_ENABLED
- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params
{
    return std::make_shared<facebook::react::NativeJustTrackSdkInternalBridgeSpecJSI>(params);
}
#endif

@end
