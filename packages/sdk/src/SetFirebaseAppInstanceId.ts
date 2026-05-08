import { rethrowNativeError } from './ErrorHandling';
import JustTrackSdkInternalBridge from './native';

/**
 * Forward the Firebase app instance id (see https://firebase.google.com/docs/reference/android/com/google/firebase/analytics/FirebaseAnalytics#public-taskstring-getappinstanceid
 * to how to obtain one) to the justtrack backend.
 *
 * @param firebaseAppInstanceId The id to forward.
 */
export async function setFirebaseAppInstanceId(firebaseAppInstanceId: string): Promise<void> {
  try {
    await JustTrackSdkInternalBridge.setFirebaseAppInstanceId(firebaseAppInstanceId);
  } catch (nativeError) {
    rethrowNativeError(nativeError, 'setFirebaseAppInstanceId');
  }
}
