export * from './Constants';
export * from './Error';
export * from './ForwardAdImpression';
export * from './ForwardTransaction';
export * from './GetAdvertiserIdInfo';
export * from './GetAttribution';
export * from './GetInstallInstanceId';
export * from './PreliminaryRetargetingParameters';
export * from './Privacy';
export * from './PublishEvent';
export * from './RemoteConfig';
export * from './RetargetingParameters';
export * from './SetAutomaticInAppPurchaseTracking';
export * from './SetUserId';
export * from './SetFirebaseAppInstanceId';
export * from './SetGlobalDimensions';
export * from './SetExperimentVariant';

import { rethrowNativeError } from './ErrorHandling';
import JustTrackSdkInternalBridge from './native';

const NO_TIME_FRAME = -1;
const NO_DELAY_SET = -2;

/**
 * Initialize your instance of the justtrack SDK by using the JusttrackSdkBuilder.
 * You have to initialize the justtrack SDK before you can use any of its features.
 */
export class JusttrackSdkBuilder {
  private apiToken: string;
  private applicationId: string | null = null;
  private applicationVersionName: string | null = null;
  private applicationVersionCode: string | null = null;

  private inactivityTimeFrameHours: number = NO_TIME_FRAME;
  private reAttributionTimeFrameDays: number = NO_TIME_FRAME;
  private reFetchReAttributionDelaySeconds: number = NO_DELAY_SET;

  private automaticInAppPurchaseTracking: boolean = true;

  private trackingId: string | null = null;
  private trackingProvider: string | null = null;

  private userId: string | null = null;

  private manualStart: boolean = false;

  private loggingEnabled: boolean = false;

  private enableConnectionTracking: boolean = false;

  private serverUrl: string | null = null;

  /**
   * Initialize a new builder.
   *
   * @param apiToken The API token provided for your client.
   */
  constructor(apiToken: string) {
    this.apiToken = apiToken;
  }

  /**
   * Set the application id of your application. For Android this is the package name and for iOS the bundle id.
   *
   * This allows the application developer to set their application id that the SDK will associate with.
   * By default, the SDK will fetch the application id of the application automatically.
   * @param applicationId The application id to be associated with the SDK.
   *
   * @returns The builder so you can chain methods if you want.
   */
  withApplicationId(applicationId: string): JusttrackSdkBuilder {
    this.applicationId = applicationId;

    return this;
  }

  /**
   * Set the application version for your application.
   *
   * This allows the application developer to set their application version that the SDK will associate with.
   * By default, the SDK will fetch the version of the application automatically.
   *
   * @param versionName The version name of the application (e.g., "1.0.0").
   * @param versionCode The version code of the application (e.g., "1").
   * @returns The builder so you can chain methods if you want.
   */
  withApplicationVersion(versionName: string, versionCode: string): JusttrackSdkBuilder {
    this.applicationVersionName = versionName;
    this.applicationVersionCode = versionCode;

    return this;
  }

  /**
   * Set the time in hours between app opens in which we try to attribute the user again. Default: 48h
   * <p>
   * An inactive user did not open the app for this time frame and will check for a new attribution
   * on the next app open. Thus, by default a user is inactive if they don't open the app at least
   * every other day.
   *
   * @param inactivityTimeFrameHours After how many hours will a user be inactive.
   * @return The builder so you can chain methods if you want.
   */
  withInactivityTimeFrameHours(inactivityTimeFrameHours: number): JusttrackSdkBuilder {
    this.inactivityTimeFrameHours = inactivityTimeFrameHours;
    return this;
  }

  /**
   * Set the time in days between attributions after which we fetch a new up-to-date attribution. Default: 14 days
   * <p>
   * A user eligible for re-attribution will fetch an attribution on the next app open. Thus, every
   * active user will by default check every two weeks for a new attribution.
   *
   * @param reAttributionTimeFrameDays After how many days will a user be eligible for re-attribution.
   * @return The builder so you can chain methods if you want.
   */
  withReAttributionTimeFrameDays(reAttributionTimeFrameDays: number): JusttrackSdkBuilder {
    this.reAttributionTimeFrameDays = reAttributionTimeFrameDays;
    return this;
  }

  /**
   * Set the time in seconds between attribution requests if a retargeting opportunity is detected. Default: 5 seconds
   * <p>
   * Set to a negative number to deactivate fetching the attribution again.
   *
   * @param reFetchReAttributionDelaySeconds The number of seconds until the attribution is fetched a second time.
   * @return The builder so you can chain methods if you want.
   */
  withReFetchReAttributionDelaySeconds(reFetchReAttributionDelaySeconds: number): JusttrackSdkBuilder {
    this.reFetchReAttributionDelaySeconds = reFetchReAttributionDelaySeconds;
    return this;
  }

  /**
   * Allows you to control whether the justtrack SDK automatically forwards in-app purchases. Default: yes
   *
   * @param enabled boolean for enabling.
   * @return The builder so you can chain methods if you want.
   */
  withAutomaticInAppPurchaseTracking(enabled: boolean): JusttrackSdkBuilder {
    this.automaticInAppPurchaseTracking = enabled;
    return this;
  }

  /**
   * Forward a user id to the justtrack backend upon SDK init.
   *
   * <p>
   * The user id must be shorter than 4096 characters and consist only of printable ASCII
   * characters (U+0020 to U+007E).
   *
   * @param userId The user id to forward.
   * @return The builder so you can chain methods if you want.
   */
  withUserId(userId: string): JusttrackSdkBuilder {
    this.userId = userId;
    return this;
  }

  /**
   * Set the tracking id the SDK will send to the backend.
   * <p>
   * The tracking id and provider must be shorter than 4096 characters and consist only of printable ASCII
   * characters (U+0020 to U+007E).
   *
   * @param trackingId The tracking id the SDK will send to the backend.
   * @param trackingProvider The tracking provider which supplied the trackingId
   * @return The builder so you can chain methods if you want.
   */
  withTrackingId(trackingId: string | null, trackingProvider: string): JusttrackSdkBuilder {
    this.trackingId = trackingId;
    this.trackingProvider = trackingProvider;
    return this;
  }

  /**
   * Dictates the nature of the start method call.
   * If set to true then the start method will have to be called by app developers after justtrack SDK initialization.
   * If set to false, which is the default value, then the start method will be automatically called by justtrack SDK after initialization.
   *
   * @param isManual whether the sdk should start manually or not
   * @return The builder so you can chain methods if you want.
   */
  withManualStart(isManual: boolean): JusttrackSdkBuilder {
    this.manualStart = isManual;
    return this;
  }

  /**
   * Decide whether the SDK should produce logs in console.
   *
   * @param enable whether logging should be enabled or not
   * @return The builder so you can chain methods if you want.
   */
  withLoggingEnabled(enable: boolean): JusttrackSdkBuilder {
    this.loggingEnabled = enable;
    return this;
  }

  /**
   * Enable connection tracking. When enabled, the SDK adds a dimension to every tracked event indicating whether the device is online or offline. Default: false
   *
   * @param enabled whether connection tracking should be enabled or not
   * @return The builder so you can chain methods if you want.
   */
  withEnableConnectionTracking(enabled: boolean): JusttrackSdkBuilder {
    this.enableConnectionTracking = enabled;
    return this;
  }

  /**
   * Set the server URL for the SDK to query.
   *
   * @param serverUrl The server URL with scheme. e.g. https://justtrack.io
   * @return The builder so you can chain methods if you want.
   * @throws Error if the URL format is invalid
   */
  withServerUrl(serverUrl: string): JusttrackSdkBuilder {
    const urlPattern = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;
    if (!urlPattern.test(serverUrl)) {
      throw new Error(`Invalid server URL format: ${serverUrl}. URL must start with http:// or https://`);
    }

    this.serverUrl = serverUrl;
    return this;
  }

  /**
   * Initialize the justtrack SDK. This must be called before any other function.
   */
  async initialize() {
    try {
      await JustTrackSdkInternalBridge.initSdk(
        this.apiToken,
        this.applicationId,
        this.applicationVersionName,
        this.applicationVersionCode,
        this.trackingId,
        this.trackingProvider,
        this.inactivityTimeFrameHours,
        this.reAttributionTimeFrameDays,
        this.reFetchReAttributionDelaySeconds,
        this.userId,
        this.automaticInAppPurchaseTracking,
        this.manualStart,
        this.loggingEnabled,
        this.serverUrl,
        this.enableConnectionTracking,
      );
    } catch (nativeError) {
      rethrowNativeError(nativeError, 'init');
    }
  }
}
