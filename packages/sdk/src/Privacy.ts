import { rethrowNativeError } from './ErrorHandling';
import JustTrackSdkInternalBridge from './native';

/**
 * The SDK starts tracking the user only after the start method is called.
 * User's unique IDs, install and app events will only be tracked after the method is used.
 * Any event preceding the start call will not be reported by the SDK.
 */
export async function start() {
  try {
    await JustTrackSdkInternalBridge.start();
  } catch (nativeError) {
    rethrowNativeError(nativeError, 'start');
  }
}

/**
 * The SDK stops tracking the user entirely.
 * No ID's or app events will be tracked or reported.
 * Any app events collected before the stop method is called will still be reported.
 */
export async function stop() {
  try {
    await JustTrackSdkInternalBridge.stop();
  } catch (nativeError) {
    rethrowNativeError(nativeError, 'stop');
  }
}

/**
 * Instruct the justtrack backend to delete identifying information about the user.
 *
 * @return  A promise which resolves as soon as the backend was notified.
 */
export async function anonymize(): Promise<boolean> {
  try {
    return await JustTrackSdkInternalBridge.anonymize();
  } catch (nativeError) {
    rethrowNativeError(nativeError, 'anonymize');
  }
}

/**
 * Instruct the justtrack backend to delete identifying information about the user.
 *
 * @return  A promise which resolves as soon as the backend was notified.
 */
export async function isRunning(): Promise<Boolean> {
  try {
    return await JustTrackSdkInternalBridge.isRunning();
  } catch (nativeError) {
    rethrowNativeError(nativeError, 'isRunning');
  }
}
