import { rethrowNativeError } from './ErrorHandling';
import JustTrackSdkInternalBridge from './native';

/**
 * Information about the advertiser id of the user.
 */
export interface AdvertiserIdInfo {
  /**
   * If the user limited ad tracking and the OS enforces it, this field is null.
   */
  advertiserId: string | null;
  /**
   * If the user limited ad tracking, this field is true. On older Android versions
   * this field might be true while the advertiser id is still available.
   */
  isLimitedAdTracking: boolean;
}

/**
 * Retrieve information about the advertiser id of the user.
 *
 * @returns A promise of {@link AdvertiserIdInfo}.
 */
export async function getAdvertiserIdInfo(): Promise<AdvertiserIdInfo> {
  try {
    return await JustTrackSdkInternalBridge.getAdvertiserIdInfo();
  } catch (nativeError) {
    rethrowNativeError(nativeError, 'getAdvertiserIdInfo');
  }
}
