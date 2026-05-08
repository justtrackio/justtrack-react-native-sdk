import JusttrackAdapterApplovin from './NativeJusttrackAdapterApplovin';

export function registerAdapter(customUserId: string | null): Promise<boolean> {
  return JusttrackAdapterApplovin.registerAdapter(customUserId);
}
