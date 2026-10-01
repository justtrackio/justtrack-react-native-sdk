package io.justtrack.reactnative;

import android.app.Activity;
import android.app.Application;
import android.content.Context;
import android.content.ContextWrapper;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReadableArray;

import com.facebook.react.bridge.ReadableMap;
import com.facebook.react.bridge.ReadableMapKeySetIterator;
import com.facebook.react.bridge.WritableArray;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.bridge.WritableNativeArray;
import com.facebook.react.bridge.WritableNativeMap;
import com.facebook.react.modules.core.DeviceEventManagerModule;
import io.justtrack.*;
import io.justtrack.config.Assignment;
import io.justtrack.config.JusttrackRemoteConfigSettings;
import io.justtrack.config.RemoteConfig;
import io.justtrack.events.*;
import io.justtrack.ads.*;
import io.justtrack.attribution.*;
import io.justtrack.crashes.*;
import io.justtrack.deeplinks.*;
import io.justtrack.exceptions.*;
import io.justtrack.integrations.*;
import io.justtrack.log.*;
import io.justtrack.retargeting.*;

import java.util.Map;
import java.util.Date;
import java.util.List;
import java.util.ArrayList;

import java.util.concurrent.atomic.AtomicInteger;

class JustTrackSdkInternalBridgeModuleImpl implements AttributionListener, RetargetingParametersListener, PreliminaryRetargetingParametersListener {

  private final @NonNull ReactApplicationContext reactContext;

  private @Nullable JustTrackSdk sdk;

  JustTrackSdkInternalBridgeModuleImpl(@NonNull ReactApplicationContext reactContext) {
    this.reactContext = reactContext;
    this.sdk = null;
  }

  void invalidate() {
    if (sdk != null) {
      sdk.shutdown();
    }
    sdk = null;
  }

  void initSdk(
    @Nullable Activity currentActivity,
    @NonNull Context reactApplicationContext,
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
    try {
      final JustTrackSdkBuilder builder;
      if (currentActivity != null) {
        builder = new JustTrackSdkBuilder(currentActivity, apiToken);
      } else {
        @Nullable Application app = findApplication(reactApplicationContext);
        if (app != null) {
          builder = new JustTrackSdkBuilder(app, apiToken);
        } else {
          throw new RuntimeException("Could neither find an activity or the application object");
        }
      }

      if (applicationId != null) {
        builder.setPackageName(applicationId);
      }

      if (applicationVersionName != null && applicationVersionCode != null) {
        builder.setApplicationVersion(applicationVersionName, applicationVersionCode);
      }
      
      if (trackingId != null && trackingProvider != null) {
        builder.setTrackingId(trackingId, trackingProvider);
      }
      if (inactivityTimeFrame > 0) {
        builder.setInactivityTimeFrame((long) inactivityTimeFrame);
      }
      if (reAttributionTimeFrame > 0) {
        builder.setReAttributionTimeFrame((long) reAttributionTimeFrame);
      }
      
      // we transform reFetchReAttributionDelaySeconds in javascript:
      // negative -> -1
      // not set ->  -2
      if (reFetchReAttributionDelaySeconds > -2) {
        builder.setReFetchReAttributionDelaySeconds((long) reFetchReAttributionDelaySeconds);
      }
      if (userId != null) {
        builder.setUserId(userId);
      }
      builder.setAutomaticInAppPurchaseTracking(automaticInAppPurchaseTracking);
      builder.setPlatformType(PlatformType.REACT_NATIVE);

      builder.setManualStart(manualStart);
      builder.setLoggingEnabled(loggingEnabled);
      builder.setEnableConnectionTracking(enableConnectionTracking);

      if (serverUrl != null) {
        builder.setServerUrl(serverUrl);
      }

      JustTrackSdk sdk = builder.build();
      sdk.registerAttributionListener(this);
      sdk.registerRetargetingParametersListener(this);
      sdk.registerPreliminaryRetargetingParametersListener(this);
      this.sdk = sdk;

      promise.resolve(null);
    } catch (Exception e) {
      rejectWithError(promise, e);
    }
  }

  void start(@NonNull Promise promise) {
    try {
      getInstance().start();
      promise.resolve(true);
    } catch (Exception e) {
      rejectWithError(promise, e);
    }
  }

  void stop(@NonNull Promise promise) {
    try {
      getInstance().stop();
      promise.resolve(true);
    } catch (Exception e) {
      rejectWithError(promise, e);
    }
  }

  void anonymize(@NonNull Promise promise) {
    try {
      forward(promise, getInstance().anonymize());
    } catch (Exception e) {
      rejectWithError(promise, e);
    }
  }

  void setExperimentVariant(
    @NonNull String experiment,
    @NonNull String variant,
    @Nullable ReadableArray tagArray,
    double happenedAtMs,
    @NonNull Promise promise
  ) {
    List<String> tags = null;
    if (tagArray != null) {
      tags = new ArrayList<>();
      for (int i = 0; i < tagArray.size(); i++) {
        tags.add(tagArray.getString(i));
      }
    }

    try {
      Date happenedAt = new Date((long) happenedAtMs);

      forwardNull(promise, sdk.setExperimentVariant(experiment, variant, tags, happenedAt));
    } catch (Exception e) {
      rejectWithError(promise, e);
    }
  }

  void isRunning(@NonNull Promise promise) {
    try {
      promise.resolve(getInstance().isRunning());
    } catch (Exception e) {
      rejectWithError(promise, e);
    }
  }

  @Nullable
  private Application findApplication(@Nullable Context context) {
    if (context instanceof Application) {
      return (Application) context;
    }
    if (context instanceof ContextWrapper) {
      return findApplication(((ContextWrapper) context).getBaseContext());
    }
    if (context != null && context != context.getApplicationContext()) {
      return findApplication(context.getApplicationContext());
    }
    return null;
  }

  void setUserId(@NonNull String userId, @NonNull Promise promise) {
    try {
      forwardNull(promise, getInstance().setUserId(userId));
    } catch (Exception e) {
      rejectWithError(promise, e);
    }
  }

  void setAutomaticInAppPurchaseTracking(boolean automaticInAppPurchaseTracking, @NonNull Promise promise) {
    try {
      JustTrackSdk sdk = getInstance();
      sdk.setAutomaticInAppPurchaseTracking(automaticInAppPurchaseTracking);
      promise.resolve(null);
    } catch (Exception e) {
      rejectWithError(promise, e);
    }
  }

  void setGlobalDimension0(@Nullable String value, @NonNull Promise promise) {
    try {
      getInstance().setGlobalDimension0(value);
      promise.resolve(null);
    } catch (Exception e) {
      rejectWithError(promise, e);
    }
  }

  void setGlobalDimension1(@Nullable String value, @NonNull Promise promise) {
    try {
      getInstance().setGlobalDimension1(value);
      promise.resolve(null);
    } catch (Exception e) {
      rejectWithError(promise, e);
    }
  }

  void setGlobalDimension2(@Nullable String value, @NonNull Promise promise) {
    try {
      getInstance().setGlobalDimension2(value);
      promise.resolve(null);
    } catch (Exception e) {
      rejectWithError(promise, e);
    }
  }

  void getAttribution(@NonNull Promise promise) {
    try {
      forwardTransformed(promise, getInstance().getAttribution(), JustTrackSdkInternalBridgeModuleImpl::serializeAttribution);
    } catch (Exception e) {
      rejectWithError(promise, e);
    }
  }

  void getRetargetingParameters(@NonNull Promise promise) {
    try {
      forwardTransformed(promise, getInstance().getRetargetingParameters(), JustTrackSdkInternalBridgeModuleImpl::serializeRetargetingParameters);
    } catch (Exception e) {
      rejectWithError(promise, e);
    }
  }

  void getPreliminaryRetargetingParameters(@NonNull Promise promise) {
    try {
      JustTrackSdk sdk = getInstance();
      @Nullable PreliminaryRetargetingParameters parameters = sdk.getPreliminaryRetargetingParameters();
      promise.resolve(serializePreliminaryRetargetingParameters(parameters));
    } catch (Exception e) {
      rejectWithError(promise, e);
    }
  }

  void forwardTransaction(
    @NonNull String productId,
    @Nullable String iOSTransactionId,
    @Nullable String iOSQuantity,
    @Nullable String androidToken,
    @Nullable String androidValue,
    @Nullable String androidCurrency,
    @Nullable String androidProductType,
    @NonNull Promise promise
  ) {
    try {
      JustTrackSdk sdk = getInstance();

      if (androidProductType.equals("INAPP")) {
        sdk.forwardInApp(
          productId,
          androidToken,
          new Money(Double.parseDouble(androidValue), androidCurrency)
        );
        promise.resolve(null);
      } else {
        sdk.forwardSubscription(
          productId,
          androidToken,
          new Money(Double.parseDouble(androidValue), androidCurrency)
        );
        promise.resolve(null);
      }
    } catch (Exception e) {
      rejectWithError(promise, e);
    }
  }

  void publishEvent(
    @NonNull String eventName,
    @NonNull ReadableMap dimensions,
    double value,
    @Nullable String unitString,
    @Nullable String currency,
    @NonNull Promise promise
  ) {
    try {
      JustTrackSdk sdk = getInstance();
      @NonNull AppEvent event = createAppEvent(
        eventName,
        dimensions,
        value,
        unitString,
        currency
      );
      forwardNull(promise, sdk.publishEvent(event));
    } catch (Exception e) {
      rejectWithError(promise, e);
    }
  }

  void setFirebaseAppInstanceId(@NonNull String firebaseAppInstanceId, @NonNull Promise promise) {
    try {
      forwardNull(promise, getInstance().setFirebaseAppInstanceId(firebaseAppInstanceId));
    } catch (Exception e) {
      rejectWithError(promise, e);
    }
  }

  void forwardAdImpression(
    @NonNull String adUnitName,
    @NonNull String adSdkName,
    @Nullable String adNetwork, 
    @Nullable String placement, 
    @Nullable String testGroup, 
    @Nullable String segmentName, 
    @Nullable String instanceName, 
    @Nullable String bundleId, 
    double revenue, 
    @Nullable String currency, 
    @NonNull Promise promise
  ) {
    try {
      JustTrackSdk sdk = getInstance();

      final AdUnit adUnit;
      switch (adUnitName) {
        case "banner":
          adUnit = AdUnit.Banner;
          break;
        case "interstitial":
          adUnit = AdUnit.Interstitial;
          break;
        case "rewarded":
          adUnit = AdUnit.Rewarded;
          break;
        case "rewarded_interstitial":
          adUnit = AdUnit.RewardedInterstitial;
          break;
        case "app_open":
          adUnit = AdUnit.AppOpen;
          break;
        case "native":
          adUnit = AdUnit.Native;
          break;
        default:
          adUnit = null;
          break;
      }

      String adUnitValue = (adUnit == null) ? adUnitName : adUnit.getEncodedName();
      @Nullable Money revenueMoney = (currency != null) ? new Money(revenue, currency) : null;

      AdImpression adImpression = new AdImpression(
        adUnitValue,
        adSdkName,
        adNetwork,
        placement,
        testGroup,
        segmentName,
        instanceName,
        bundleId,
        revenueMoney,
        null
      );

      forwardNull(promise, sdk.forwardAdImpression(adImpression));
    } catch (Exception e) {
      rejectWithError(promise, e);
    }
  }

  void getAdvertiserIdInfo(@NonNull Promise promise) {
    try {
      forwardTransformed(promise, getInstance().getAdvertiserIdInfo(), JustTrackSdkInternalBridgeModuleImpl::serializeAdvertiserIdInfo);
    } catch (Exception e) {
      rejectWithError(promise, e);
    }
  }

    void getInstallInstanceId(@NonNull Promise promise) {
    try {
      forward(promise, getInstance().getInstallInstanceId());
    } catch (Exception e) {
      rejectWithError(promise, e);
    }
  }

  void remoteConfigFetch(@NonNull Promise promise) {
    try {
      forwardNull(promise, getInstance().getRemoteConfig().fetch());
    } catch (Exception e) {
      rejectWithError(promise, e);
    }
  }

  void remoteConfigActivate(@NonNull ReadableArray experimentIds, @NonNull Promise promise) {
    try {
      List<String> ids = new ArrayList<>();
      for (int i = 0; i < experimentIds.size(); i++) {
        ids.add(experimentIds.getString(i));
      }
      forwardNull(promise, getInstance().getRemoteConfig().activate(ids));
    } catch (Exception e) {
      rejectWithError(promise, e);
    }
  }

  void remoteConfigFetchAndActivate(@NonNull Promise promise) {
    try {
      forwardNull(promise, getInstance().getRemoteConfig().fetchAndActivate());
    } catch (Exception e) {
      rejectWithError(promise, e);
    }
  }

  void remoteConfigSetConfig(double minFetchIntervalInSeconds) {
    if (sdk == null) {
      return;
    }
    JusttrackRemoteConfigSettings settings = new JusttrackRemoteConfigSettings((long) minFetchIntervalInSeconds);
    sdk.getRemoteConfig().setConfig(settings);
  }

  @Nullable
  WritableArray remoteConfigGetAll() {
    if (sdk == null) {
      return null;
    }
    List<Assignment> assignments = sdk.getRemoteConfig().getAll();
    if (assignments == null) {
      return null;
    }
    WritableArray result = new WritableNativeArray();
    for (Assignment assignment : assignments) {
      result.pushMap(serializeAssignment(assignment));
    }
    return result;
  }

  @Nullable
  WritableMap remoteConfigGetAssignment(@NonNull String configKey) {
    if (sdk == null) {
      return null;
    }
    List<Assignment> assignments = sdk.getRemoteConfig().getAll();
    if (assignments != null) {
      for (Assignment assignment : assignments) {
        if (assignment.getConfigKey().equals(configKey)) {
          return serializeAssignment(assignment);
        }
      }
    }
    return null;
  }

  @Nullable
  String remoteConfigGetString(@NonNull String configKey) {
    if (sdk == null) {
      return null;
    }
    return sdk.getRemoteConfig().getString(configKey);
  }

  @Nullable
  Boolean remoteConfigGetBoolean(@NonNull String configKey) {
    if (sdk == null) {
      return null;
    }
    return sdk.getRemoteConfig().getBoolean(configKey);
  }

  @Nullable
  Double remoteConfigGetNumber(@NonNull String configKey) {
    if (sdk == null) {
      return null;
    }
    return sdk.getRemoteConfig().getDouble(configKey);
  }

  @NonNull
  private static WritableMap serializeAssignment(@NonNull Assignment assignment) {
    WritableMap map = new WritableNativeMap();
    map.putString("experimentId", assignment.getExperimentId());
    map.putString("configKey", assignment.getConfigKey());
    map.putString("configValue", assignment.getConfigValue());
    map.putBoolean("isPending", assignment.isPending());
    return map;
  }

  @NonNull
  private JustTrackSdk getInstance() throws SdkNotInitialized {
    if (sdk == null) {
      throw new SdkNotInitialized();
    }

    return sdk;
  }

  @NonNull
  private AppEvent createAppEvent(
    @NonNull String eventName,
    @NonNull ReadableMap dimensions,
    double value,
    @Nullable String unitString,
    @Nullable String currency) {
    AppEvent customEvent = new AppEvent(eventName);
    ReadableMapKeySetIterator iterator = dimensions.keySetIterator();
    while (iterator.hasNextKey()) {
      String key = iterator.nextKey();
      customEvent.addDimension(key, dimensions.getString(key));
    }
    if (unitString != null) {
      switch (unitString) {
        case "count":
          customEvent.setCount(value);
          break;
        case "seconds":
          customEvent.setSeconds(value);
          break;
        case "milliseconds":
          customEvent.setMilliseconds(value);
          break;
      }
    }
    if (currency != null) {
      customEvent.setValue(new Money(value, currency));
    }
    return customEvent;
  }

  @NonNull
  private static WritableMap serializeAttribution(@NonNull Attribution response) {
    WritableMap map = new WritableNativeMap();
    map.putString("userType", response.getUserType());
    map.putMap("campaign", serializeCampaign(response.getCampaign()));
    map.putMap("channel", serializeChannel(response.getChannel()));
    map.putMap("partner", serializeNamed(response.getPartner()));
    if (response.getSourceId() != null) {
      map.putString("sourceId", response.getSourceId());
    } else {
      map.putNull("sourceId");
    }
    if (response.getSourceBundleId() != null) {
      map.putString("sourceBundleId", response.getSourceBundleId());
    } else {
      map.putNull("sourceBundleId");
    }
    if (response.getSourcePlacement() != null) {
      map.putString("sourcePlacement", response.getSourcePlacement());
    } else {
      map.putNull("sourcePlacement");
    }
    if (response.getAdsetId() != null) {
      map.putString("adsetId", response.getAdsetId());
    } else {
      map.putNull("adsetId");
    }
    map.putDouble("createdAt", (double) response.getCreatedAt().getTime());
    map.putBoolean("isRedownload", response.isRedownload());

    return map;
  }

  @NonNull
  private static WritableMap serializeNamed(@NonNull IdString data) {
    WritableMap map = new WritableNativeMap();
    map.putInt("id", data.getId());
    map.putString("name", data.getName());

    return map;
  }

  @NonNull
  private static WritableMap serializeCampaign(@NonNull Campaign data) {
    WritableMap map = new WritableNativeMap();
    map.putString("id", data.getId());
    map.putString("name", data.getName());
    map.putString("type", data.getType());
    map.putBoolean("isOrganic", data.isOrganic());

    return map;
  }

  @NonNull
  private static WritableMap serializeChannel(@NonNull Channel data) {
    WritableMap map = serializeNamed(data);
    map.putBoolean("isIncent", data.isIncent());

    return map;
  }

  @Nullable
  private static WritableMap serializeRetargetingParameters(@Nullable RetargetingParameters parameters) {
    if (parameters == null) {
      return null;
    }

    WritableMap map = new WritableNativeMap();
    map.putBoolean("wasAlreadyInstalled", parameters.wasAlreadyInstalled());
    if (parameters.getUri() != null) {
      map.putString("uri", parameters.getUri().toString());
    } else {
      map.putNull("uri");
    }
    WritableMap parameterMap = new WritableNativeMap();
    for (Map.Entry<String, String> entry : parameters.getParameters().entrySet()) {
      parameterMap.putString(entry.getKey(), entry.getValue());
    }
    map.putMap("parameters", parameterMap);
    if (parameters.getPromotionParameter() != null) {
      map.putString("promotion", parameters.getPromotionParameter());
    } else {
      map.putNull("promotion");
    }

    return map;
  }

  private static final AtomicInteger nextCallbackId = new AtomicInteger(0);

  @Nullable
  private WritableMap serializePreliminaryRetargetingParameters(@Nullable PreliminaryRetargetingParameters parameters) throws SdkNotInitialized {
    @Nullable WritableMap baseMap = serializeRetargetingParameters(parameters);
    if (parameters == null || baseMap == null) {
      return null;
    }

    int callbackId = nextCallbackId.incrementAndGet();
    baseMap.putInt("callbackId", callbackId);

    parameters.validate().registerCallback(new io.justtrack.Callback<PreliminaryRetargetingParameters.ValidateResult>() {
      @Override
      public void resolve(PreliminaryRetargetingParameters.ValidateResult response) {
        WritableMap params = new WritableNativeMap();
        params.putMap("attribution", serializeAttribution(response.getAttribution()));
        params.putBoolean("valid", response.isValid());
        WritableMap retargetingParams = serializeRetargetingParameters(response.validParameters());
        if (retargetingParams != null) {
          params.putMap("parameters", retargetingParams);
        } else {
          params.putNull("parameters");
        }
        params.putInt("callbackId", callbackId);
        reactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class).emit("justTrackPreliminaryRetargetingParametersValidated", params);
      }

      @Override
      public void reject(@NonNull Throwable exception) {
        WritableMap params = new WritableNativeMap();
        StringBuilder message = new StringBuilder();
        Throwable current = exception;
        while (current != null) {
          message.append(current.getClass().getName()).append(": '").append(current.getMessage()).append('\'');
          current = current.getCause();
          if (current != null) {
            message.append("\ncaused by ");
          }
        }
        params.putString("exception", message.toString());
        params.putInt("callbackId", callbackId);
        reactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class).emit("justTrackPreliminaryRetargetingParametersValidationFailed", params);
      }
    });

    return baseMap;
  }

  @NonNull
  private static WritableMap serializeAdvertiserIdInfo(@NonNull AdvertiserIdInfo info) {
    WritableMap infoMap = new WritableNativeMap();
    infoMap.putString("advertiserId", info.getAdvertiserId());
    infoMap.putBoolean("isLimitedAdTracking", info.isLimitedAdTracking());

    return infoMap;
  }

  private static void rejectWithError(@NonNull Promise promise, @NonNull Throwable exception) {
    promise.reject("EUNSPECIFIED", exception.getClass().getName() + ": " + exception.getMessage(), exception);
  }

  @Override
  public void onAttributionReceived(@NonNull Attribution attribution) {
    WritableMap params = serializeAttribution(attribution);
    reactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class).emit("justTrackAttribution", params);
  }

  @Override
  public void onRetargetingParametersReceived(@NonNull RetargetingParameters retargetingParameters) {
    WritableMap params = serializeRetargetingParameters(retargetingParameters);
    reactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class).emit("justTrackRetargetingParameters", params);
  }

  @Override
  public void onPreliminaryRetargetingParametersReceived(@NonNull PreliminaryRetargetingParameters preliminaryRetargetingParameters) {
    try {
      WritableMap params = serializePreliminaryRetargetingParameters(preliminaryRetargetingParameters);
      reactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class).emit("justTrackPreliminaryRetargetingParameters", params);
    } catch (SdkNotInitialized e) {
      throw new RuntimeException("Impossible - got an event from the SDK, but the SDK reports as being uninitialized", e);
    }
  }

  private <T> void forward(@NonNull Promise promise, @NonNull AsyncFuture<T> future) throws SdkNotInitialized {
    forwardTransformed(promise, future, null);
  }

  private <T> void forwardNull(@NonNull Promise promise, @NonNull AsyncFuture<T> future) throws SdkNotInitialized {
    forwardTransformed(promise, future, result -> null);
  }

  private <T, OUT> void forwardTransformed(@NonNull Promise promise, @NonNull AsyncFuture<T> future, @Nullable Function<T, OUT> transformer) throws SdkNotInitialized {
    future.registerCallback(new io.justtrack.Callback<T>() {
      @Override
      public void resolve(T result) {
        promise.resolve(transformer == null ? result : transformer.apply(result));
      }

      @Override
      public void reject(@NonNull Throwable exception) {
        rejectWithError(promise, exception);
      }
    });
  }

  private interface Function<IN, OUT> {
    OUT apply(IN in);
  }
}
