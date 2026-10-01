import type { Spec } from '../../src/NativeJustTrackSdkInternalBridge';

type MockedSpec = {
  [K in keyof Spec]: Spec[K] extends (...args: infer A) => infer R ? jest.Mock<R, A> : Spec[K];
};

/**
 *
 */
export const mockNativeBridge = {
  getConstants: jest.fn(() => ({})),

  initSdk: jest.fn(() => Promise.resolve()),
  start: jest.fn(() => Promise.resolve(true)),
  stop: jest.fn(() => Promise.resolve(true)),
  anonymize: jest.fn(() => Promise.resolve(true)),
  isRunning: jest.fn(() => Promise.resolve(true)),

  getAttribution: jest.fn(() =>
    Promise.resolve({
      userType: 'acquisition',
      campaign: {
        id: '1',
        name: 'test_campaign',
        type: 'acquisition',
        isOrganic: false,
      },
      partner: {
        id: 2,
        name: 'test_partner',
      },
      channel: {
        id: 3,
        name: 'test_channel',
        isIncent: false,
      },
      sourceId: 'test_source_id',
      sourceBundleId: 'com.test.bundle',
      sourcePlacement: 'test_placement',
      adsetId: 'test_adset_id',
      isRedownload: false,
      createdAt: Date.now(),
    }),
  ),

  getInstallInstanceId: jest.fn(() => Promise.resolve('test_instance_id')),

  publishEvent: jest.fn(() => Promise.resolve()),

  forwardAdImpression: jest.fn(() => Promise.resolve(true)),

  forwardTransaction: jest.fn(() => Promise.resolve()),

  getAdvertiserIdInfo: jest.fn(() =>
    Promise.resolve({
      advertiserId: 'test_advertiser_id',
      isLimitedAdTracking: false,
    }),
  ),

  getPreliminaryRetargetingParameters: jest.fn(() =>
    Promise.resolve({
      callbackId: 1,
      wasAlreadyInstalled: false,
      uri: 'test://uri',
      promotion: null,
      parameters: {},
    }),
  ),

  getRetargetingParameters: jest.fn(() =>
    Promise.resolve({
      wasAlreadyInstalled: false,
      uri: 'test://uri',
      promotion: null,
      parameters: {},
    }),
  ),

  setUserId: jest.fn(() => Promise.resolve()),
  setFirebaseAppInstanceId: jest.fn(() => Promise.resolve()),
  setGlobalDimension0: jest.fn(() => Promise.resolve()),
  setGlobalDimension1: jest.fn(() => Promise.resolve()),
  setGlobalDimension2: jest.fn(() => Promise.resolve()),
  setExperimentVariant: jest.fn(() => Promise.resolve()),
  setAutomaticInAppPurchaseTracking: jest.fn(() => Promise.resolve()),

  remoteConfigFetch: jest.fn(() => Promise.resolve()),
  remoteConfigActivate: jest.fn(() => Promise.resolve()),
  remoteConfigFetchAndActivate: jest.fn(() => Promise.resolve()),
  remoteConfigSetConfig: jest.fn(() => undefined),
  remoteConfigGetAll: jest.fn(() => null),
  remoteConfigGetAssignment: jest.fn(() => null),
  remoteConfigGetString: jest.fn(() => null),
  remoteConfigGetBoolean: jest.fn(() => null),
  remoteConfigGetNumber: jest.fn(() => null),
} as unknown as MockedSpec;

/**
 * Reset all mock functions to their initial state.
 */
export function resetAllMocks() {
  Object.values(mockNativeBridge).forEach(mock => {
    if (typeof mock === 'function' && 'mockClear' in mock) {
      (mock as jest.Mock).mockClear();
    }
  });
}
