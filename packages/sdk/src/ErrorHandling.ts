import { JustTrackError } from './Error';

/**
 * Converts a native error to JustTrackError, logs it, and re-throws it.
 *
 * @param nativeError - The error thrown by the native bridge
 * @param methodName - The name of the method that failed (e.g., 'getTestGroupId')
 * @throws {JustTrackError} Always throws the converted error
 */
export function rethrowNativeError(nativeError: unknown, methodName: string): never {
  const error = JustTrackError.fromNativeError(nativeError);
  console.error(`JustTrackSdk::${methodName} failed: ${error}`);
  throw error;
}
