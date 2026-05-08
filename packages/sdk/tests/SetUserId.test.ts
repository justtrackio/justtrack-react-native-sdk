import { setUserId } from '../src/SetUserId';
import { mockNativeBridge, resetAllMocks } from './__mocks__/nativeBridge';
import { JustTrackError } from '../src/Error';

jest.mock('../src/native', () => {
  const { mockNativeBridge } = jest.requireActual('./__mocks__/nativeBridge');
  return mockNativeBridge;
});

describe('SetUserId', () => {
  beforeEach(() => {
    resetAllMocks();
  });

  describe('setUserId', () => {
    it('should call native bridge with user id', async () => {
      await setUserId('user-123');

      expect(mockNativeBridge.setUserId).toHaveBeenCalledTimes(1);
      expect(mockNativeBridge.setUserId).toHaveBeenCalledWith('user-123');
    });

    it('should call native bridge with different user ids', async () => {
      await setUserId('first-user');
      await setUserId('second-user');

      expect(mockNativeBridge.setUserId).toHaveBeenCalledTimes(2);
      expect(mockNativeBridge.setUserId).toHaveBeenNthCalledWith(1, 'first-user');
      expect(mockNativeBridge.setUserId).toHaveBeenNthCalledWith(2, 'second-user');
    });

    it('should handle empty string user id', async () => {
      await setUserId('');

      expect(mockNativeBridge.setUserId).toHaveBeenCalledWith('');
    });

    it('should handle long user id', async () => {
      const longUserId = 'a'.repeat(4000);

      await setUserId(longUserId);

      expect(mockNativeBridge.setUserId).toHaveBeenCalledWith(longUserId);
    });

    it('should handle native errors and throw JustTrackError', async () => {
      const nativeError = {
        code: 'ERR_INVALID_USER_ID',
        message: 'User ID exceeds maximum length',
        userInfo: {},
      };
      mockNativeBridge.setUserId.mockRejectedValueOnce(nativeError);

      await expect(setUserId('invalid-user')).rejects.toThrow(JustTrackError);
    });

    it('should return void on success', async () => {
      const result = await setUserId('user-123');

      expect(result).toBeUndefined();
    });
  });
});
