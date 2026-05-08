import JusttrackAdapterFirebase from './NativeJusttrackAdapterFirebase';

export function registerAdapter(): Promise<boolean> {
  if (!JusttrackAdapterFirebase) {
    console.warn('JustTrackSDK: JusttrackAdapterFirebase module not found');
    return Promise.resolve(false);
  }
  return JusttrackAdapterFirebase.registerAdapter();
}
