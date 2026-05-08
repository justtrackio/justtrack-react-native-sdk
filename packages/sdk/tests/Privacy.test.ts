import { start, stop, anonymize, isRunning } from '../src/Privacy';
import { mockNativeBridge, resetAllMocks } from './__mocks__/nativeBridge';
import { JustTrackError } from '../src/Error';

jest.mock('../src/native', () => {
  const { mockNativeBridge } = jest.requireActual('./__mocks__/nativeBridge');
  return mockNativeBridge;
});

describe('Privacy', () => {
  beforeEach(() => {
    resetAllMocks();
  });

  describe('start', () => {
    it('should call native bridge to start tracking', async () => {
      await start();

      expect(mockNativeBridge.start).toHaveBeenCalledTimes(1);
    });

    it('should handle native errors and throw JustTrackError', async () => {
      const nativeError = {
        code: 'ERR_START',
        message: 'Failed to start tracking',
        userInfo: {},
      };
      mockNativeBridge.start.mockRejectedValueOnce(nativeError);

      await expect(start()).rejects.toThrow(JustTrackError);
    });

    it('should return void on success', async () => {
      const result = await start();

      expect(result).toBeUndefined();
    });
  });

  describe('stop', () => {
    it('should call native bridge to stop tracking', async () => {
      await stop();

      expect(mockNativeBridge.stop).toHaveBeenCalledTimes(1);
    });

    it('should handle native errors and throw JustTrackError', async () => {
      const nativeError = {
        code: 'ERR_STOP',
        message: 'Failed to stop tracking',
        userInfo: {},
      };
      mockNativeBridge.stop.mockRejectedValueOnce(nativeError);

      await expect(stop()).rejects.toThrow(JustTrackError);
    });

    it('should return void on success', async () => {
      const result = await stop();

      expect(result).toBeUndefined();
    });
  });

  describe('anonymize', () => {
    it('should call native bridge to anonymize user', async () => {
      const result = await anonymize();

      expect(mockNativeBridge.anonymize).toHaveBeenCalledTimes(1);
      expect(result).toBe(true);
    });

    it('should return boolean value from native bridge', async () => {
      mockNativeBridge.anonymize.mockResolvedValueOnce(false);

      const result = await anonymize();

      expect(result).toBe(false);
    });

    it('should handle native errors and throw JustTrackError', async () => {
      const nativeError = {
        code: 'ERR_ANONYMIZE',
        message: 'Failed to anonymize user',
        userInfo: {},
      };
      mockNativeBridge.anonymize.mockRejectedValueOnce(nativeError);

      await expect(anonymize()).rejects.toThrow(JustTrackError);
    });
  });

  describe('isRunning', () => {
    it('should call native bridge to check if tracking is running', async () => {
      const result = await isRunning();

      expect(mockNativeBridge.isRunning).toHaveBeenCalledTimes(1);
      expect(result).toBe(true);
    });

    it('should return false when tracking is not running', async () => {
      mockNativeBridge.isRunning.mockResolvedValueOnce(false);

      const result = await isRunning();

      expect(result).toBe(false);
    });

    it('should handle native errors and throw JustTrackError', async () => {
      const nativeError = {
        code: 'ERR_IS_RUNNING',
        message: 'Failed to check tracking status',
        userInfo: {},
      };
      mockNativeBridge.isRunning.mockRejectedValueOnce(nativeError);

      await expect(isRunning()).rejects.toThrow(JustTrackError);
    });
  });

  describe('integration', () => {
    it('should allow starting, checking status, and stopping tracking', async () => {
      await start();
      expect(mockNativeBridge.start).toHaveBeenCalledTimes(1);

      const running = await isRunning();
      expect(running).toBe(true);

      await stop();
      expect(mockNativeBridge.stop).toHaveBeenCalledTimes(1);
    });

    it('should allow anonymizing and then checking status', async () => {
      const anonymized = await anonymize();
      expect(anonymized).toBe(true);

      const running = await isRunning();
      expect(running).toBe(true);
    });
  });
});
