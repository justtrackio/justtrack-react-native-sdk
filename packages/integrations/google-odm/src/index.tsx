import JusttrackAdapterGoogleOdm from './NativeJusttrackAdapterGoogleOdm';

export function registerAdapter(): Promise<boolean> {
  return JusttrackAdapterGoogleOdm.registerAdapter();
}
