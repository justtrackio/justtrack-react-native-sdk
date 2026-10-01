import { setGlobalDimension0, setGlobalDimension1, setGlobalDimension2 } from '../src/SetGlobalDimensions';
import { mockNativeBridge, resetAllMocks } from './__mocks__/nativeBridge';
import { JustTrackError } from '../src/Error';

jest.mock('../src/native', () => {
  const { mockNativeBridge } = jest.requireActual('./__mocks__/nativeBridge');
  return mockNativeBridge;
});

describe('SetGlobalDimensions', () => {
  beforeEach(() => {
    resetAllMocks();
  });

  describe('setGlobalDimension0', () => {
    it('should call native bridge with value', async () => {
      await setGlobalDimension0('warrior');

      expect(mockNativeBridge.setGlobalDimension0).toHaveBeenCalledTimes(1);
      expect(mockNativeBridge.setGlobalDimension0).toHaveBeenCalledWith('warrior');
    });

    it('should call native bridge with null to clear', async () => {
      await setGlobalDimension0(null);

      expect(mockNativeBridge.setGlobalDimension0).toHaveBeenCalledWith(null);
    });

    it('should handle native errors and throw JustTrackError', async () => {
      const nativeError = {
        code: 'ERR_SDK_NOT_INITIALIZED',
        message: 'SDK not initialized',
        userInfo: {},
      };
      mockNativeBridge.setGlobalDimension0.mockRejectedValueOnce(nativeError);

      await expect(setGlobalDimension0('value')).rejects.toThrow(JustTrackError);
    });

    it('should return void on success', async () => {
      const result = await setGlobalDimension0('test');

      expect(result).toBeUndefined();
    });
  });

  describe('setGlobalDimension1', () => {
    it('should call native bridge with value', async () => {
      await setGlobalDimension1('experiment_a');

      expect(mockNativeBridge.setGlobalDimension1).toHaveBeenCalledTimes(1);
      expect(mockNativeBridge.setGlobalDimension1).toHaveBeenCalledWith('experiment_a');
    });

    it('should call native bridge with null to clear', async () => {
      await setGlobalDimension1(null);

      expect(mockNativeBridge.setGlobalDimension1).toHaveBeenCalledWith(null);
    });

    it('should handle native errors and throw JustTrackError', async () => {
      const nativeError = {
        code: 'ERR_SDK_NOT_INITIALIZED',
        message: 'SDK not initialized',
        userInfo: {},
      };
      mockNativeBridge.setGlobalDimension1.mockRejectedValueOnce(nativeError);

      await expect(setGlobalDimension1('value')).rejects.toThrow(JustTrackError);
    });
  });

  describe('setGlobalDimension2', () => {
    it('should call native bridge with value', async () => {
      await setGlobalDimension2('level_5');

      expect(mockNativeBridge.setGlobalDimension2).toHaveBeenCalledTimes(1);
      expect(mockNativeBridge.setGlobalDimension2).toHaveBeenCalledWith('level_5');
    });

    it('should call native bridge with null to clear', async () => {
      await setGlobalDimension2(null);

      expect(mockNativeBridge.setGlobalDimension2).toHaveBeenCalledWith(null);
    });

    it('should handle native errors and throw JustTrackError', async () => {
      const nativeError = {
        code: 'ERR_SDK_NOT_INITIALIZED',
        message: 'SDK not initialized',
        userInfo: {},
      };
      mockNativeBridge.setGlobalDimension2.mockRejectedValueOnce(nativeError);

      await expect(setGlobalDimension2('value')).rejects.toThrow(JustTrackError);
    });
  });
});
