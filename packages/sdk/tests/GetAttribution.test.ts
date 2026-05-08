import { getAttribution, registerAttributionListener } from '../src/GetAttribution';
import { mockNativeBridge, resetAllMocks } from './__mocks__/nativeBridge';
import { JustTrackError } from '../src/Error';

jest.mock('../src/native', () => {
  const { mockNativeBridge } = jest.requireActual('./__mocks__/nativeBridge');
  return mockNativeBridge;
});

describe('GetAttribution', () => {
  beforeEach(() => {
    resetAllMocks();
  });

  describe('getAttribution', () => {
    it('should call native bridge and return attribution data with converted date', async () => {
      const result = await getAttribution();

      expect(mockNativeBridge.getAttribution).toHaveBeenCalledTimes(1);
      expect(result).toHaveProperty('createdAt');
      expect(result.createdAt).toBeInstanceOf(Date);
      expect(result.userType).toBe('acquisition');
      expect(result.type).toBe('install');
    });

    it('should convert timestamp to Date object', async () => {
      const timestamp = 1234567890000;
      mockNativeBridge.getAttribution.mockResolvedValueOnce({
        userType: 'acquisition',
        type: 'install',
        campaign: { id: 1, name: 'test', type: 'acquisition', isOrganic: false },
        partner: { id: 2, name: 'partner' },
        channel: { id: 3, name: 'channel', isIncent: false },
        sourceId: null,
        sourceBundleId: null,
        sourcePlacement: null,
        adsetId: null,
        isRedownload: false,
        createdAt: timestamp,
      });

      const result = await getAttribution();

      expect(result.createdAt).toBeInstanceOf(Date);
      expect(result.createdAt.getTime()).toBe(timestamp);
    });

    it('should return complete attribution data structure', async () => {
      const result = await getAttribution();

      expect(result).toMatchObject({
        userType: 'acquisition',
        type: 'install',
        campaign: expect.objectContaining({
          id: expect.any(Number),
          name: expect.any(String),
          type: expect.any(String),
          isOrganic: expect.any(Boolean),
        }),
        partner: expect.objectContaining({
          id: expect.any(Number),
          name: expect.any(String),
        }),
        channel: expect.objectContaining({
          id: expect.any(Number),
          name: expect.any(String),
          isIncent: expect.any(Boolean),
        }),
        isRedownload: expect.any(Boolean),
        createdAt: expect.any(Date),
      });
    });

    it('should handle attribution data with all optional fields populated', async () => {
      mockNativeBridge.getAttribution.mockResolvedValueOnce({
        userType: 'retargeting',
        type: 'reattribution',
        campaign: { id: 10, name: 'retargeting-campaign', type: 'retargeting', isOrganic: false },
        partner: { id: 20, name: 'retargeting-partner' },
        channel: { id: 30, name: 'retargeting-channel', isIncent: true },
        sourceId: 'source-123',
        sourceBundleId: 'com.source.bundle',
        sourcePlacement: 'banner',
        adsetId: 'adset-456',
        isRedownload: true,
        createdAt: 9999999999999,
      });

      const result = await getAttribution();

      expect(result.userType).toBe('retargeting');
      expect(result.type).toBe('reattribution');
      expect(result.sourceId).toBe('source-123');
      expect(result.sourceBundleId).toBe('com.source.bundle');
      expect(result.sourcePlacement).toBe('banner');
      expect(result.adsetId).toBe('adset-456');
      expect(result.isRedownload).toBe(true);
      expect(result.channel.isIncent).toBe(true);
    });

    it('should handle native errors and throw JustTrackError', async () => {
      const nativeError = {
        code: 'ERR_ATTRIBUTION',
        message: 'Failed to get attribution',
        userInfo: {},
      };
      mockNativeBridge.getAttribution.mockRejectedValueOnce(nativeError);

      await expect(getAttribution()).rejects.toThrow(JustTrackError);
    });
  });

  describe('registerAttributionListener', () => {
    it('should return a subscription object with remove method', () => {
      const mockListener = jest.fn();

      const subscription = registerAttributionListener(mockListener);

      expect(subscription).toBeDefined();
      expect(subscription).toHaveProperty('remove');
      expect(typeof subscription.remove).toBe('function');
    });

    it('should allow registering multiple listeners', () => {
      const listener1 = jest.fn();
      const listener2 = jest.fn();

      const subscription1 = registerAttributionListener(listener1);
      const subscription2 = registerAttributionListener(listener2);

      expect(subscription1).toBeDefined();
      expect(subscription2).toBeDefined();
      expect(subscription1).not.toBe(subscription2);
    });

    it('should call remove on subscription to unsubscribe', () => {
      const mockListener = jest.fn();

      const subscription = registerAttributionListener(mockListener);
      
      expect(() => subscription.remove()).not.toThrow();
    });
  });
});
