import { rethrowNativeError } from './ErrorHandling';
import JustTrackSdkInternalBridge from './native';

/**
 * The test group id of the user.
 * @deprecated Consult with documentation for alternative approaches. https://docs.justtrack.io/sdk/overview
 */
export type TestGroupId = 1 | 2 | 3;

/**
 * Retrieve the test group of the user. The test group is computed from the advertiser id, so if
 * that is not available, the promise resolves to null.
 * @deprecated Consult with documentation for alternative approaches. https://docs.justtrack.io/sdk/overview
 */
export async function getTestGroupId(): Promise<TestGroupId | null> {
  try {
    return await JustTrackSdkInternalBridge.getTestGroupId();
  } catch (nativeError) {
    rethrowNativeError(nativeError, 'getTestGroupId');
  }
}
