import { getAdvertiserIdInfo } from '../src/GetAdvertiserIdInfo';
import { mockNativeBridge, resetAllMocks } from './__mocks__/nativeBridge';
import { JustTrackError } from '../src/Error';

jest.mock('../src/native', () => {
  const { mockNativeBridge } = jest.requireActual('./__mocks__/nativeBridge');
  return mockNativeBridge;
});

describe('GetAdvertiserIdInfo', () => {
  beforeEach(() => {
    resetAllMocks();
  });

  describe('getAdvertiserIdInfo', () => {
    it('should call native bridge and return advertiser id info', async () => {
      const result = await getAdvertiserIdInfo();

      expect(mockNativeBridge.getAdvertiserIdInfo).toHaveBeenCalledTimes(1);
      expect(result).toEqual({
        advertiserId: 'test_advertiser_id',
        isLimitedAdTracking: false,
      });
    });

    it('should return advertiser id info with limited ad tracking', async () => {
      mockNativeBridge.getAdvertiserIdInfo.mockResolvedValueOnce({
        advertiserId: null,
        isLimitedAdTracking: true,
      });

      const result = await getAdvertiserIdInfo();

      expect(result.advertiserId).toBeNull();
      expect(result.isLimitedAdTracking).toBe(true);
    });

    it('should return advertiser id info with advertiser id available', async () => {
      mockNativeBridge.getAdvertiserIdInfo.mockResolvedValueOnce({
        advertiserId: 'abc-123-def-456',
        isLimitedAdTracking: false,
      });

      const result = await getAdvertiserIdInfo();

      expect(result.advertiserId).toBe('abc-123-def-456');
      expect(result.isLimitedAdTracking).toBe(false);
    });

    it('should handle native errors and throw JustTrackError', async () => {
      const nativeError = {
        code: 'ERR_ADVERTISER_ID',
        message: 'Failed to get advertiser id',
        userInfo: {},
      };
      mockNativeBridge.getAdvertiserIdInfo.mockRejectedValueOnce(nativeError);

      await expect(getAdvertiserIdInfo()).rejects.toThrow(JustTrackError);
    });
  });
});
