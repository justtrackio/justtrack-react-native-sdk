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
 * The retargeting parameters your app was started with.
 */
export interface RetargetingParameters {
  wasAlreadyInstalled: boolean;
  uri: string | null;
  promotion: string | null;
  parameters: RetargetingParametersMap;
}

/**
 * A map of retargeting parameters.
 */
export type RetargetingParametersMap = {
  [key: string]: string;
};

/**
 * Retrieve the retargeting parameters your app was started with. These parameters are only available
 * on the first start of the app after a retargeting click was performed.
 */
export async function getRetargetingParameters(): Promise<RetargetingParameters | null> {
  try {
    const retargetingParameters: RetargetingParameters | null =
      await JustTrackSdkInternalBridge.getRetargetingParameters();
    return retargetingParameters;
  } catch (nativeError) {
    rethrowNativeError(nativeError, 'getRetargetingParameters');
  }
}

/**
 * Register a listener which is called once retargeting parameters are available.
 *
 * @param listener The listener which is called once retargeting parameters are available.
 * @returns A subscription object that can be used to unregister the listener.
 */
export function registerRetargetingParametersListener(
  listener: (retargetingParameters: RetargetingParameters) => void,
): EmitterSubscription {
  return eventEmitter.addListener('justTrackRetargetingParameters', listener);
}
