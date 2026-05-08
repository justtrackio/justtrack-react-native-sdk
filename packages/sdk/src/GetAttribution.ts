import { NativeEventEmitter, Platform } from 'react-native';
import type { EmitterSubscription } from 'react-native';
import { rethrowNativeError } from './ErrorHandling';
import JustTrackSdkInternalBridge from './native';

var eventEmitter: NativeEventEmitter;

if (Platform.OS === 'android') {
  eventEmitter = new NativeEventEmitter();
} else {
  eventEmitter = new NativeEventEmitter(JustTrackSdkInternalBridge);
}

/**
 * The attribution data returned by justtrack backend.
 */
export interface AttributionData extends BaseAttributionData {
  createdAt: Date;
}

/**
 * The representation of the attribution data returned by justtrack backend.
 */
interface BaseAttributionData {
  /**
   * Get the type of the current install. Can be "acquisition" or "retargeting".
   *
   * @return The type of the current install.
   */
  userType: string;

  /**
   * Get the type of the attribution.
   *
   * @return The type of the attribution.
   */
  type: string;

  /**
   * Get the campaign to which this user was attributed to.
   *
   * @return The campaign the user was attributed to.
   */
  campaign: AttributionCampaign;

  /**
   * Get the id and name of the partner the user was attributed to.
   *
   * @return The partner the user was attributed to.
   */
  partner: AttributionPartner;

  /**
   * Get the id, name, and incent flag of the channel the user was attributed to.
   *
   * @return The channel the user was attributed to.
   */
  channel: AttributionChannel;

  /**
   * Get the source id the user was attributed to, if any.
   *
   * @return The source id the user was attributed to.
   */
  sourceId: string | null;

  /**
   * Get the source bundle id the user was attributed to, if any.
   *
   * @return The source bundle id the user was attributed to.
   */
  sourceBundleId: string | null;

  /**
   * Get the source placement the user was attributed to, if any.
   *
   * @return The source placement the user was attributed to.
   */
  sourcePlacement: string | null;

  /**
   * Get the adset id the user was attributed to, if any.
   *
   * @return The adset id the user was attributed to.
   */
  adsetId: string | null;

  /**
   * Check whether the user have previously download the application or not.
   *
   * @return Whether the user have previously download the application or not.
   */
  isRedownload: boolean;
}

/**
 * A named entity with id and name.
 */
export interface AttributionNamed {
  id: number;
  name: string;
}

/**
 * A representation of the campaign the user was attributed to.
 */
export interface AttributionCampaign extends AttributionNamed {
  /**
   * Get the type of the campaign. Can be "acquisition" or "retargeting".
   *
   * @return The type of the campaign.
   */
  type: string;
  /**
   * Check if the campaign is an organic "campaign" (i.e., the user directly installed from the
   * app marketplace without seeing any ads).
   *
   * @return Whether the campaign is a campaign for organic users.
   */
  isOrganic: boolean;
}

/**
 * A representation of the network the user was attributed to.
 */
export interface AttributionPartner extends AttributionNamed {}

/**
 * A representation of the channel the user was attributed to.
 */
export interface AttributionChannel extends AttributionNamed {
  isIncent: boolean;
}

/**
 * The internal representation of the attribution data returned by justtrack backend.
 */
export interface InternalAttributionData extends BaseAttributionData {
  /**
   * Get the date the attribution was created at.
   *
   * @return The date of the attribution.
   */
  createdAt: number;
}

function mkExternalAttributionData(attributionData: InternalAttributionData): AttributionData {
  const { createdAt, ...response } = attributionData;
  // the java side can only return a double with the number of milliseconds,
  // so we need to convert this into a new date
  return {
    ...response,
    createdAt: new Date(createdAt),
  };
}

/**
 * Perform the attribution for the user and return the response containing
 * data about the source of the user and the uuid of the user.
 *
 * @returns A promise of {@link AttributionData}.
 */
export async function getAttribution(): Promise<AttributionData> {
  try {
    const response: InternalAttributionData = await JustTrackSdkInternalBridge.getAttribution();
    return mkExternalAttributionData(response);
  } catch (nativeError) {
    rethrowNativeError(nativeError, 'getAttribution');
  }
}

/**
 * Register a listener for attribution events.
 *
 * @param listener The listener which is called once the attribution data is available.
 * @returns A subscription object that can be used to unregister the listener.
 */
export function registerAttributionListener(listener: (attribution: AttributionData) => void): EmitterSubscription {
  return eventEmitter.addListener('justTrackAttribution', (attribution: InternalAttributionData): void => {
    return listener(mkExternalAttributionData(attribution));
  });
}
