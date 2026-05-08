import { setAutomaticInAppPurchaseTracking } from '../src/SetAutomaticInAppPurchaseTracking';
import { mockNativeBridge, resetAllMocks } from './__mocks__/nativeBridge';
import { JustTrackError } from '../src/Error';

jest.mock('../src/native', () => {
  const { mockNativeBridge } = jest.requireActual('./__mocks__/nativeBridge');
  return mockNativeBridge;
});

describe('SetAutomaticInAppPurchaseTracking', () => {
  beforeEach(() => {
    resetAllMocks();
  });

  describe('setAutomaticInAppPurchaseTracking', () => {
    it('should call native bridge with true to enable automatic tracking', async () => {
      await setAutomaticInAppPurchaseTracking(true);

      expect(mockNativeBridge.setAutomaticInAppPurchaseTracking).toHaveBeenCalledTimes(1);
      expect(mockNativeBridge.setAutomaticInAppPurchaseTracking).toHaveBeenCalledWith(true);
    });

    it('should call native bridge with false to disable automatic tracking', async () => {
      await setAutomaticInAppPurchaseTracking(false);

      expect(mockNativeBridge.setAutomaticInAppPurchaseTracking).toHaveBeenCalledTimes(1);
      expect(mockNativeBridge.setAutomaticInAppPurchaseTracking).toHaveBeenCalledWith(false);
    });

    it('should call native bridge multiple times with different values', async () => {
      await setAutomaticInAppPurchaseTracking(true);
      await setAutomaticInAppPurchaseTracking(false);
      await setAutomaticInAppPurchaseTracking(true);

      expect(mockNativeBridge.setAutomaticInAppPurchaseTracking).toHaveBeenCalledTimes(3);
      expect(mockNativeBridge.setAutomaticInAppPurchaseTracking).toHaveBeenNthCalledWith(1, true);
      expect(mockNativeBridge.setAutomaticInAppPurchaseTracking).toHaveBeenNthCalledWith(2, false);
      expect(mockNativeBridge.setAutomaticInAppPurchaseTracking).toHaveBeenNthCalledWith(3, true);
    });

    it('should handle native errors and throw JustTrackError', async () => {
      const nativeError = {
        code: 'ERR_TRACKING',
        message: 'Failed to set automatic in-app purchase tracking',
        userInfo: {},
      };
      mockNativeBridge.setAutomaticInAppPurchaseTracking.mockRejectedValueOnce(nativeError);

      await expect(setAutomaticInAppPurchaseTracking(true)).rejects.toThrow(JustTrackError);
    });

    it('should return void on success', async () => {
      const result = await setAutomaticInAppPurchaseTracking(true);

      expect(result).toBeUndefined();
    });
  });
});
