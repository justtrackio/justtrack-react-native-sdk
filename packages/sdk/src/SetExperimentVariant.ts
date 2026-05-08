import { rethrowNativeError } from './ErrorHandling';
import JustTrackSdkInternalBridge from './native';

/**
 * Use this method to share the information about the test group assigned to the user.
 *
 * @param experiment The name of the A/B test. Must be maximum 256 characters and consist only of printable ASCII.
 * @param variant The test group the user is assigned to. Must be maximum 256 characters and consist only of printable ASCII.
 * @param tags You can add tags to your experiments which can describe the purpose. You can add a maximum of 5 tags.
 * @param happenedAtMs  The time at which the user was assigned to the test group. Defaults to the time at which the server received the assignment request if not provided.
 *
 * @returns A promise which resolves as soon as the backend was notified.
 */
export async function setExperimentVariant(
  experiment: string,
  variant: string,
  tags: string[] | null,
  happenedAtMs: number | null,
): Promise<void> {
  try {
    const timestamp = Number(happenedAtMs ?? Date.now());

    return await JustTrackSdkInternalBridge.setExperimentVariant(experiment, variant, tags, timestamp);
  } catch (nativeError) {
    rethrowNativeError(nativeError, 'setExperimentVariant');
  }
}
