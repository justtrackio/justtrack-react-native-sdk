import { rethrowNativeError } from './ErrorHandling';
import JustTrackSdkInternalBridge from './native';

/**
 * Retrieve the justtrack user id.
 */
export async function getInstallInstanceId(): Promise<string> {
  try {
    return await JustTrackSdkInternalBridge.getInstallInstanceId();
  } catch (nativeError) {
    rethrowNativeError(nativeError, 'getInstallInstanceId');
  }
}
