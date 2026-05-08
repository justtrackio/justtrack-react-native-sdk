import { getInstallInstanceId } from '../src/GetInstallInstanceId';
import { mockNativeBridge, resetAllMocks } from './__mocks__/nativeBridge';
import { JustTrackError } from '../src/Error';

jest.mock('../src/native', () => {
  const { mockNativeBridge } = jest.requireActual('./__mocks__/nativeBridge');
  return mockNativeBridge;
});

describe('GetInstallInstanceId', () => {
  beforeEach(() => {
    resetAllMocks();
  });

  describe('getInstallInstanceId', () => {
    it('should call native bridge and return install instance id', async () => {
      const result = await getInstallInstanceId();

      expect(mockNativeBridge.getInstallInstanceId).toHaveBeenCalledTimes(1);
      expect(result).toBe('test_instance_id');
    });

    it('should handle native errors and throw JustTrackError', async () => {
      const nativeError = {
        code: 'ERR_NATIVE',
        message: 'Failed to get install instance id',
        userInfo: {},
      };
      mockNativeBridge.getInstallInstanceId.mockRejectedValueOnce(nativeError);

      await expect(getInstallInstanceId()).rejects.toThrow(JustTrackError);
    });

    it('should return different values from native bridge', async () => {
      mockNativeBridge.getInstallInstanceId.mockResolvedValueOnce('instance-123');

      const result = await getInstallInstanceId();

      expect(result).toBe('instance-123');
    });
  });
});
