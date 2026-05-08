import JusttrackAdapterIronsource from './NativeJusttrackAdapterIronsource';

export function registerAdapter(customUserId: string | null): Promise<boolean> {
  return JusttrackAdapterIronsource.registerAdapter(customUserId);
}
