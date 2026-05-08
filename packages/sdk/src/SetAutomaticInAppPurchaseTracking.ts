import { rethrowNativeError } from './ErrorHandling';
import JustTrackSdkInternalBridge from './native';

/**
 * The justtrack SDK can automatically track in-app product and subscription purchases and
 * forward them to the justtrack backend. It is enabled by default, but this method allows you
 * to configure the automation for your needs.
 *
 * @param automaticInAppPurchaseTracking Set this to true to automatically forward in-app product and subscription purchases.
 */
export async function setAutomaticInAppPurchaseTracking(automaticInAppPurchaseTracking: boolean): Promise<void> {
  try {
    return await JustTrackSdkInternalBridge.setAutomaticInAppPurchaseTracking(automaticInAppPurchaseTracking);
  } catch (nativeError) {
    rethrowNativeError(nativeError, 'setAutomaticInAppPurchaseTracking');
  }
}
