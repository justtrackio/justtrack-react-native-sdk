import { Money } from './index';
import { rethrowNativeError } from './ErrorHandling';
import JustTrackSdkInternalBridge from './native';

/**
 * All different formats of the ad impression.
 */
export enum AdUnit {
  Banner = 'banner',
  Interstitial = 'interstitial',
  Rewarded = 'rewarded',
  RewardedInterstitial = 'rewarded_interstitial',
  AppOpen = 'app_open',
  Native = 'native',
}

/**
 * Ad impression payload forwarded to the justtrack backend.
 */
export class AdImpression {
  /**
   * The format of the ad impression.
   */
  adUnit: AdUnit | string;
  /**
   * The name of the SDK which provided the event; for example "ironsource" or "admob".
   */
  adSdkName: string;
  /**
   * The name of the ad network which provided the ad. May be null.
   */
  adNetwork?: string | null;
  /**
   * The placement of the ad. May be null.
   */
  placement?: string | null;
  /**
   * The test group of the user if we are A/B testing. May be null.
   */
  testGroup?: string | null;
  /**
   * The name of the segment of the ad. May be null.
   */
  segmentName?: string | null;
  /**
   * The name of the instance of the ad. May be null.
   */
  instanceName?: string | null;
  /**
   * The bundle ID of the advertised app. May be null.
   */
  bundleId?: string | null;
  /**
   * The amount of revenue this ad generated. May be zero (or missing) but must not be negative.
   */
  revenue?: Money | null;

  /**
   * Creates an AdImpression instance.
   * @param adUnit The format of the ad impression.
   * @param adSdkName The name of the SDK which provided the event; for example "ironsource" or "admob".
   */
  constructor(adUnit: AdUnit | string, adSdkName: string) {
    this.adUnit = adUnit;
    this.adSdkName = adSdkName;
  }

  /**
   * Creates an AdImpression instance with ad network.
   * @param adNetwork The name of the ad network which provided the ad. May be null.
   * @returns AdImpression instance
   */
  withAdNetwork(adNetwork: string | null): AdImpression {
    this.adNetwork = adNetwork;
    return this;
  }

  /**
   * Creates an AdImpression instance with ad placement.
   * @param placement The placement of the ad. May be null.
   * @returns AdImpression instance
   */
  withPlacement(placement: string | null): AdImpression {
    this.placement = placement;
    return this;
  }

  /**
   * Creates an AdImpression instance with test group.
   * @param testGroup The test group of the user if we are A/B testing. May be null.
   * @returns AdImpression instance
   */
  withTestGroup(testGroup: string | null): AdImpression {
    this.testGroup = testGroup;
    return this;
  }

  /**
   * Creates an AdImpression instance with segment name.
   * @param segmentName The name of the segment of the ad. May be null.
   * @returns AdImpression instance
   */
  withSegmentName(segmentName: string | null): AdImpression {
    this.segmentName = segmentName;
    return this;
  }

  /**
   * Creates an AdImpression instance with instance name.
   * @param instanceName The name of the instance of the ad. May be null.
   * @returns AdImpression instance
   */
  withInstanceName(instanceName: string | null): AdImpression {
    this.instanceName = instanceName;
    return this;
  }

  /**
   * Creates an AdImpression instance with bundle ID.
   * @param bundleId The bundle ID of the advertised app. May be null.
   * @returns AdImpression instance
   */
  withBundleId(bundleId: string | null): AdImpression {
    this.bundleId = bundleId;
    return this;
  }

  /**
   * Creates an AdImpression instance with revenue.
   * @param revenue The amount of revenue this ad generated. May be zero (or missing) but must not be negative.
   * @returns AdImpression instance
   */
  withRevenue(revenue: Money | null): AdImpression {
    this.revenue = revenue;
    return this;
  }
}

/**
 * Forward an {@link AdImpression} to the justtrack backend. Depending on the ad SDK we will use this
 * data to display the correct amount of ad revenue your app generated.
 *
 * @param impression The {@link AdImpression} to forward.
 *
 * @return A promise which is resolved once the SDK forward the {@link AdImpression}.
 */
export async function forwardAdImpression(impression: AdImpression): Promise<void> {
  try {
    await JustTrackSdkInternalBridge.forwardAdImpression(
      String(impression.adUnit),
      impression.adSdkName,
      impression.adNetwork || null,
      impression.placement || null,
      impression.testGroup || null,
      impression.segmentName || null,
      impression.instanceName || null,
      impression.bundleId || null,
      impression.revenue ? impression.revenue.value : 0,
      impression.revenue ? impression.revenue.currency : 'USD',
    );
  } catch (nativeError) {
    rethrowNativeError(nativeError, 'forwardAdImpression');
  }
}
