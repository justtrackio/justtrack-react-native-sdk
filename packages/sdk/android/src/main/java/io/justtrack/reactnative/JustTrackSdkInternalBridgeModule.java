package io.justtrack.reactnative;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReadableArray;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReadableMap;
import com.facebook.react.bridge.WritableArray;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.module.annotations.ReactModule;


import io.justtrack.integrations.IntegrationAdapter;

@ReactModule(name = JustTrackSdkInternalBridgeModule.NAME)
public class JustTrackSdkInternalBridgeModule extends NativeJustTrackSdkInternalBridgeSpec {
  static final String NAME = "JustTrackSdkInternalBridge";

  private final @NonNull JustTrackSdkInternalBridgeModuleImpl impl;

  public JustTrackSdkInternalBridgeModule(@NonNull ReactApplicationContext reactContext) {
    super(reactContext);
    this.impl = new JustTrackSdkInternalBridgeModuleImpl(reactContext);
  }

  @Override
  public void invalidate() {
    super.invalidate();
    impl.invalidate();
  }

  @Override
  public void initSdk(
    @NonNull String apiToken,
    @Nullable String applicationId,
    @Nullable String applicationVersionName,
    @Nullable String applicationVersionCode,
    @Nullable String trackingId,
    @Nullable String trackingProvider,
    double inactivityTimeFrame,
    double reAttributionTimeFrame,
    double reFetchReAttributionDelaySeconds,
    @Nullable String userId,
    boolean automaticInAppPurchaseTracking,
    boolean manualStart,
    boolean loggingEnabled,
    @Nullable String serverUrl,
    boolean enableConnectionTracking,
    @NonNull Promise promise
  ) {
    impl.initSdk(
      getCurrentActivity(),
      getReactApplicationContext(),
      apiToken,
      applicationId,
      applicationVersionName,
      applicationVersionCode,
      trackingId,
      trackingProvider,
      inactivityTimeFrame,
      reAttributionTimeFrame,
      reFetchReAttributionDelaySeconds,
      userId,
      automaticInAppPurchaseTracking,
      manualStart,
      loggingEnabled,
      serverUrl,
      enableConnectionTracking,
      promise
    );
  }

  @Override public String getName() { return JustTrackSdkInternalBridgeModule.NAME; }

  @Override
  public void start(@NonNull Promise promise) {
    impl.start(promise);
  }

  @Override
  public void stop(@NonNull Promise promise) {
    impl.stop(promise);
  }

  @Override
  public void anonymize(@NonNull Promise promise) {
    impl.anonymize(promise);
  }

  @Override
  public void isRunning(@NonNull Promise promise) {
    impl.isRunning(promise);
  }

  @Override
  public void setUserId(@NonNull String userId, @NonNull Promise promise) {
    impl.setUserId(userId, promise);
  }

  @Override
  public void setAutomaticInAppPurchaseTracking(boolean automaticInAppPurchaseTracking, @NonNull Promise promise) {
    impl.setAutomaticInAppPurchaseTracking(automaticInAppPurchaseTracking, promise);
  }

  @Override
  public void setGlobalDimension0(@Nullable String value, @NonNull Promise promise) {
    impl.setGlobalDimension0(value, promise);
  }

  @Override
  public void setGlobalDimension1(@Nullable String value, @NonNull Promise promise) {
    impl.setGlobalDimension1(value, promise);
  }

  @Override
  public void setGlobalDimension2(@Nullable String value, @NonNull Promise promise) {
    impl.setGlobalDimension2(value, promise);
  }

  @Override
  public void getAttribution(@NonNull Promise promise) {
    impl.getAttribution(promise);
  }

  @Override
  public void getRetargetingParameters(@NonNull Promise promise) {
    impl.getRetargetingParameters(promise);
  }

  @Override
  public void getPreliminaryRetargetingParameters(@NonNull Promise promise) {
    impl.getPreliminaryRetargetingParameters(promise);
  }

  @Override
  public void publishEvent(
    @NonNull String eventName,
    @NonNull ReadableMap dimensions,
    double value,
    @Nullable String unitString,
    @Nullable String currency,
    @NonNull Promise promise
  ) {
    impl.publishEvent(eventName, dimensions, value, unitString, currency, promise);
  }

  @Override
  public void setFirebaseAppInstanceId(@NonNull String firebaseAppInstanceId, @NonNull Promise promise) {
    impl.setFirebaseAppInstanceId(firebaseAppInstanceId, promise);
  }
  @Override
  public void forwardAdImpression(@NonNull String adUnitName, @NonNull String adSdkName, @Nullable String adNetwork, @Nullable String placement, @Nullable String testGroup, @Nullable String segmentName, @Nullable String instanceName, @Nullable String bundleId, double revenue, @Nullable String currency, @NonNull Promise promise) {
    impl.forwardAdImpression(adUnitName, adSdkName, adNetwork, placement, testGroup, segmentName, instanceName, bundleId, revenue, currency, promise);
  }

  @Override
  public void getAdvertiserIdInfo(@NonNull Promise promise) {
    impl.getAdvertiserIdInfo(promise);
  }

  @Override
  public void getInstallInstanceId(@NonNull Promise promise) {
    impl.getInstallInstanceId(promise);
  }

  @Override
  public void setExperimentVariant(
    @NonNull String experiment,
    @NonNull String variant,
    @Nullable ReadableArray tagArray,
    double happenedAtMs,
    @NonNull Promise promise
  ) {
    impl.setExperimentVariant(experiment, variant, tagArray, happenedAtMs, promise);
  }

  @Override
  public void forwardTransaction(
    @NonNull String productId,
    @Nullable String iOSTransactionId,
    @Nullable String iOSQuantity,
    @Nullable String androidToken,
    @Nullable String androidValue,
    @Nullable String androidCurrency,
    @Nullable String androidProductType,
    @NonNull Promise promise
  ) {
    impl.forwardTransaction(
      productId,
      iOSTransactionId,
      iOSQuantity,
      androidToken,
      androidValue,
      androidCurrency,
      androidProductType,
      promise
    );
  }

  @Override
  public void remoteConfigFetch(@NonNull Promise promise) {
    impl.remoteConfigFetch(promise);
  }

  @Override
  public void remoteConfigActivate(@NonNull ReadableArray experimentIds, @NonNull Promise promise) {
    impl.remoteConfigActivate(experimentIds, promise);
  }

  @Override
  public void remoteConfigFetchAndActivate(@NonNull Promise promise) {
    impl.remoteConfigFetchAndActivate(promise);
  }

  @Override
  public void remoteConfigSetConfig(double minFetchIntervalInSeconds) {
    impl.remoteConfigSetConfig(minFetchIntervalInSeconds);
  }

  @Override
  @Nullable
  public WritableArray remoteConfigGetAll() {
    return impl.remoteConfigGetAll();
  }

  @Override
  @Nullable
  public WritableMap remoteConfigGetAssignment(@NonNull String configKey) {
    return impl.remoteConfigGetAssignment(configKey);
  }

  @Override
  @Nullable
  public String remoteConfigGetString(@NonNull String configKey) {
    return impl.remoteConfigGetString(configKey);
  }

  @Override
  @Nullable
  public Boolean remoteConfigGetBoolean(@NonNull String configKey) {
    return impl.remoteConfigGetBoolean(configKey);
  }

  @Override
  @Nullable
  public Double remoteConfigGetNumber(@NonNull String configKey) {
    return impl.remoteConfigGetNumber(configKey);
  }
}
