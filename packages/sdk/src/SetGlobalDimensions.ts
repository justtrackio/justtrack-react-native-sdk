import { rethrowNativeError } from './ErrorHandling';
import JustTrackSdkInternalBridge from './native';

/**
 * Sets the value for global dimension 0 (`jt_global_0`).
 *
 * Global dimensions are automatically attached to all future events sent by the SDK.
 * They persist across sessions and app launches until explicitly cleared or the app is re-installed.
 *
 * @param value The dimension value. Pass `null` to clear the dimension.
 */
export async function setGlobalDimension0(value: string | null): Promise<void> {
  try {
    return await JustTrackSdkInternalBridge.setGlobalDimension0(value);
  } catch (nativeError) {
    rethrowNativeError(nativeError, 'setGlobalDimension0');
  }
}

/**
 * Sets the value for global dimension 1 (`jt_global_1`).
 *
 * Global dimensions are automatically attached to all future events sent by the SDK.
 * They persist across sessions and app launches until explicitly cleared or the app is re-installed.
 *
 * @param value The dimension value. Pass `null` to clear the dimension.
 */
export async function setGlobalDimension1(value: string | null): Promise<void> {
  try {
    return await JustTrackSdkInternalBridge.setGlobalDimension1(value);
  } catch (nativeError) {
    rethrowNativeError(nativeError, 'setGlobalDimension1');
  }
}

/**
 * Sets the value for global dimension 2 (`jt_global_2`).
 *
 * Global dimensions are automatically attached to all future events sent by the SDK.
 * They persist across sessions and app launches until explicitly cleared or the app is re-installed.
 *
 * @param value The dimension value. Pass `null` to clear the dimension.
 */
export async function setGlobalDimension2(value: string | null): Promise<void> {
  try {
    return await JustTrackSdkInternalBridge.setGlobalDimension2(value);
  } catch (nativeError) {
    rethrowNativeError(nativeError, 'setGlobalDimension2');
  }
}
