declare module "./localConfig.generated" {
  export type LocalConfig = {
    androidApiKey: string;
    iosApiKey: string;
    serverUrl: string;
    applovinSdkKey: string;
    ironsourceAppKey: string;
    androidMetaAppId: string;
    androidMetaAppToken: string;
    iosMetaAppId: string;
    iosMetaAppToken: string;
  };

  export const localConfig: LocalConfig;

  export function getLocalApiKeyForPlatform(platform: string): string;

  export function getLocalServerUrl(): string;

  export function getApplovinSdkKey(): string;

  export function getIronsourceAppKey(): string;

  export function getMetaAppIdForPlatform(platform: string): string;

  export function getMetaAppTokenForPlatform(platform: string): string;

  export default localConfig;
}
