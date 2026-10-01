import { TurboModuleRegistry } from 'react-native';
import type { TurboModule } from 'react-native';
import type { InternalAttributionData } from './GetAttribution';
import type { AdvertiserIdInfo } from './GetAdvertiserIdInfo';
import type { RetargetingParameters } from './RetargetingParameters';
import type { InternalPreliminaryRetargetingParameters } from './PreliminaryRetargetingParameters';

/**
 * Internal class. Do not use directly.
 */
export interface Spec extends TurboModule {
  readonly getConstants: () => {};

  initSdk(
    apiToken: string,
    applicationId: string | null,
    applicationVersionName: string | null,
    applicationVersionCode: string | null,
    trackingId: string | null,
    trackingProvider: string | null,
    inactivityTimeFrame: number,
    reAttributionTimeFrame: number,
    reFetchReAttributionDelaySeconds: number,
    userId: string | null,
    automaticInAppPurchaseTracking: boolean,
    manualStart: boolean,
    loggingEnabled: boolean,
    serverUrl: string | null,
    enableConnectionTracking: boolean,
  ): Promise<void>;
  start(): Promise<boolean>;
  stop(): Promise<boolean>;
  anonymize(): Promise<boolean>;
  isRunning(): Promise<boolean>;
  getAttribution(): Promise<InternalAttributionData>;
  getInstallInstanceId(): Promise<string>;
  publishEvent(
    eventName: string,
    dimensions: {
      [dimension: string]: string;
    },
    value: number,
    unit: string | null,
    currency: string | null,
  ): Promise<void>;
  forwardAdImpression(
    adUnitName: string,
    sdkName: string,
    network: string | null,
    placement: string | null,
    testGroup: string | null,
    segmentName: string | null,
    instanceName: string | null,
    bundleId: string | null,
    value: number,
    currency: string | null,
  ): Promise<boolean>;
  getAdvertiserIdInfo(): Promise<AdvertiserIdInfo>;
  setAutomaticInAppPurchaseTracking(automaticInAppPurchaseTracking: boolean): Promise<void>;
  setUserId(userId: string): Promise<void>;
  setFirebaseAppInstanceId(firebaseAppInstanceId: string): Promise<void>;
  setGlobalDimension0(value: string | null): Promise<void>;
  setGlobalDimension1(value: string | null): Promise<void>;
  setGlobalDimension2(value: string | null): Promise<void>;
  getRetargetingParameters(): Promise<RetargetingParameters | null>;
  getPreliminaryRetargetingParameters(): Promise<InternalPreliminaryRetargetingParameters | null>;
  setExperimentVariant(experiment: string, variant: string, tags: string[] | null, happenedAtMs: number): Promise<void>;
  forwardTransaction(
    productId: string,
    iOSTransactionId: string | null,
    iOSQuantity: string | null,
    androidToken: string | null,
    androidValue: string | null,
    androidCurrency: string | null,
    androidProductType: string | null,
  ): Promise<void>;
  remoteConfigFetch(): Promise<void>;
  remoteConfigActivate(experimentIds: string[]): Promise<void>;
  remoteConfigFetchAndActivate(): Promise<void>;
  remoteConfigSetConfig(minFetchIntervalInSeconds: number): void;
  remoteConfigGetAll(): Object[] | null;
  remoteConfigGetAssignment(configKey: string): Object | null;
  remoteConfigGetString(configKey: string): string | null;
  remoteConfigGetBoolean(configKey: string): boolean | null;
  remoteConfigGetNumber(configKey: string): number | null;
}

/**
 * Internal class. Do not use directly.
 */
export default TurboModuleRegistry.getEnforcing<Spec>('JustTrackSdkInternalBridge') as Spec | null;
