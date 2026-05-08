import { setFirebaseAppInstanceId } from '../src/SetFirebaseAppInstanceId';
import { mockNativeBridge, resetAllMocks } from './__mocks__/nativeBridge';
import { JustTrackError } from '../src/Error';

jest.mock('../src/native', () => {
  const { mockNativeBridge } = jest.requireActual('./__mocks__/nativeBridge');
  return mockNativeBridge;
});

describe('SetFirebaseAppInstanceId', () => {
  beforeEach(() => {
    resetAllMocks();
  });

  describe('setFirebaseAppInstanceId', () => {
    it('should call native bridge with Firebase app instance id', async () => {
      await setFirebaseAppInstanceId('firebase-instance-123');

      expect(mockNativeBridge.setFirebaseAppInstanceId).toHaveBeenCalledTimes(1);
      expect(mockNativeBridge.setFirebaseAppInstanceId).toHaveBeenCalledWith('firebase-instance-123');
    });

    it('should call native bridge with different instance ids', async () => {
      await setFirebaseAppInstanceId('instance-1');
      await setFirebaseAppInstanceId('instance-2');

      expect(mockNativeBridge.setFirebaseAppInstanceId).toHaveBeenCalledTimes(2);
      expect(mockNativeBridge.setFirebaseAppInstanceId).toHaveBeenNthCalledWith(1, 'instance-1');
      expect(mockNativeBridge.setFirebaseAppInstanceId).toHaveBeenNthCalledWith(2, 'instance-2');
    });

    it('should handle native errors and throw JustTrackError', async () => {
      const nativeError = {
        code: 'ERR_FIREBASE',
        message: 'Failed to set Firebase app instance id',
        userInfo: {},
      };
      mockNativeBridge.setFirebaseAppInstanceId.mockRejectedValueOnce(nativeError);

      await expect(setFirebaseAppInstanceId('invalid-id')).rejects.toThrow(JustTrackError);
    });

    it('should return void on success', async () => {
      const result = await setFirebaseAppInstanceId('firebase-123');

      expect(result).toBeUndefined();
    });
  });
});
