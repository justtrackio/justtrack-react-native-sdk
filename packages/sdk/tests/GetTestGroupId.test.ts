import { getTestGroupId } from '../src/GetTestGroupId';
import { mockNativeBridge, resetAllMocks } from './__mocks__/nativeBridge';
import { JustTrackError } from '../src/Error';

jest.mock('../src/native', () => {
  const { mockNativeBridge } = jest.requireActual('./__mocks__/nativeBridge');
  return mockNativeBridge;
});

describe('GetTestGroupId', () => {
  beforeEach(() => {
    resetAllMocks();
  });

  describe('getTestGroupId', () => {
    it('should call native bridge and return null when test group id is not available', async () => {
      const result = await getTestGroupId();

      expect(mockNativeBridge.getTestGroupId).toHaveBeenCalledTimes(1);
      expect(result).toBeNull();
    });

    it('should return test group id 1', async () => {
      mockNativeBridge.getTestGroupId.mockResolvedValueOnce(1);

      const result = await getTestGroupId();

      expect(result).toBe(1);
    });

    it('should return test group id 2', async () => {
      mockNativeBridge.getTestGroupId.mockResolvedValueOnce(2);

      const result = await getTestGroupId();

      expect(result).toBe(2);
    });

    it('should return test group id 3', async () => {
      mockNativeBridge.getTestGroupId.mockResolvedValueOnce(3);

      const result = await getTestGroupId();

      expect(result).toBe(3);
    });

    it('should handle native errors and throw JustTrackError', async () => {
      const nativeError = {
        code: 'ERR_NO_ADVERTISER_ID',
        message: 'Advertiser ID not available',
        userInfo: {},
      };
      mockNativeBridge.getTestGroupId.mockRejectedValueOnce(nativeError);

      await expect(getTestGroupId()).rejects.toThrow(JustTrackError);
    });
  });
});
