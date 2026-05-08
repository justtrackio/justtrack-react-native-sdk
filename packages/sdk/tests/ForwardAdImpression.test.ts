import { AdImpression, AdUnit, forwardAdImpression } from '../src/ForwardAdImpression';
import { Money } from '../src/index';
import { mockNativeBridge, resetAllMocks } from './__mocks__/nativeBridge';
import { JustTrackError } from '../src/Error';

jest.mock('../src/native', () => {
  const { mockNativeBridge } = jest.requireActual('./__mocks__/nativeBridge');
  return mockNativeBridge;
});

describe('ForwardAdImpression', () => {
  beforeEach(() => {
    resetAllMocks();
  });

  describe('AdImpression class', () => {
    describe('constructor', () => {
      it('should create an AdImpression with adUnit and adSdkName', () => {
        const impression = new AdImpression(AdUnit.Banner, 'admob');

        expect(impression.adUnit).toBe(AdUnit.Banner);
        expect(impression.adSdkName).toBe('admob');
      });

      it('should create an AdImpression with string adUnit', () => {
        const impression = new AdImpression('custom_ad_unit', 'ironsource');

        expect(impression.adUnit).toBe('custom_ad_unit');
        expect(impression.adSdkName).toBe('ironsource');
      });

      it('should create an AdImpression with all AdUnit enum values', () => {
        expect(new AdImpression(AdUnit.Banner, 'sdk').adUnit).toBe('banner');
        expect(new AdImpression(AdUnit.Interstitial, 'sdk').adUnit).toBe('interstitial');
        expect(new AdImpression(AdUnit.Rewarded, 'sdk').adUnit).toBe('rewarded');
        expect(new AdImpression(AdUnit.RewardedInterstitial, 'sdk').adUnit).toBe('rewarded_interstitial');
        expect(new AdImpression(AdUnit.AppOpen, 'sdk').adUnit).toBe('app_open');
        expect(new AdImpression(AdUnit.Native, 'sdk').adUnit).toBe('native');
      });
    });

    describe('builder methods', () => {
      it('should set ad network with withAdNetwork', () => {
        const impression = new AdImpression(AdUnit.Banner, 'admob').withAdNetwork('google');

        expect(impression.adNetwork).toBe('google');
      });

      it('should set placement with withPlacement', () => {
        const impression = new AdImpression(AdUnit.Interstitial, 'admob').withPlacement('home_screen');

        expect(impression.placement).toBe('home_screen');
      });

      it('should set test group with withTestGroup', () => {
        const impression = new AdImpression(AdUnit.Rewarded, 'admob').withTestGroup('group_a');

        expect(impression.testGroup).toBe('group_a');
      });

      it('should set segment name with withSegmentName', () => {
        const impression = new AdImpression(AdUnit.Banner, 'admob').withSegmentName('premium_users');

        expect(impression.segmentName).toBe('premium_users');
      });

      it('should set instance name with withInstanceName', () => {
        const impression = new AdImpression(AdUnit.Native, 'admob').withInstanceName('main_feed');

        expect(impression.instanceName).toBe('main_feed');
      });

      it('should set bundle id with withBundleId', () => {
        const impression = new AdImpression(AdUnit.AppOpen, 'admob').withBundleId('com.advertiser.app');

        expect(impression.bundleId).toBe('com.advertiser.app');
      });

      it('should set revenue with withRevenue', () => {
        const revenue = new Money(1.5, 'USD');
        const impression = new AdImpression(AdUnit.Rewarded, 'admob').withRevenue(revenue);

        expect(impression.revenue).toBe(revenue);
        expect(impression.revenue?.value).toBe(1.5);
        expect(impression.revenue?.currency).toBe('USD');
      });

      it('should allow method chaining with all builder methods', () => {
        const revenue = new Money(2.5, 'EUR');
        const impression = new AdImpression(AdUnit.Rewarded, 'ironsource')
          .withAdNetwork('unity')
          .withPlacement('level_complete')
          .withTestGroup('test_group_b')
          .withSegmentName('high_value')
          .withInstanceName('rewarded_video_1')
          .withBundleId('com.example.game')
          .withRevenue(revenue);

        expect(impression.adUnit).toBe(AdUnit.Rewarded);
        expect(impression.adSdkName).toBe('ironsource');
        expect(impression.adNetwork).toBe('unity');
        expect(impression.placement).toBe('level_complete');
        expect(impression.testGroup).toBe('test_group_b');
        expect(impression.segmentName).toBe('high_value');
        expect(impression.instanceName).toBe('rewarded_video_1');
        expect(impression.bundleId).toBe('com.example.game');
        expect(impression.revenue?.value).toBe(2.5);
        expect(impression.revenue?.currency).toBe('EUR');
      });

      it('should return the same AdImpression instance for chaining', () => {
        const impression = new AdImpression(AdUnit.Banner, 'admob');
        const result = impression.withAdNetwork('test');

        expect(result).toBe(impression);
      });

      it('should allow setting null values', () => {
        const impression = new AdImpression(AdUnit.Banner, 'admob')
          .withAdNetwork(null)
          .withPlacement(null)
          .withTestGroup(null)
          .withSegmentName(null)
          .withInstanceName(null)
          .withBundleId(null)
          .withRevenue(null);

        expect(impression.adNetwork).toBeNull();
        expect(impression.placement).toBeNull();
        expect(impression.testGroup).toBeNull();
        expect(impression.segmentName).toBeNull();
        expect(impression.instanceName).toBeNull();
        expect(impression.bundleId).toBeNull();
        expect(impression.revenue).toBeNull();
      });
    });
  });

  describe('forwardAdImpression', () => {
    it('should call native bridge with impression data', async () => {
      const impression = new AdImpression(AdUnit.Banner, 'admob');

      await forwardAdImpression(impression);

      expect(mockNativeBridge.forwardAdImpression).toHaveBeenCalledTimes(1);
      expect(mockNativeBridge.forwardAdImpression).toHaveBeenCalledWith(
        'banner',
        'admob',
        null,
        null,
        null,
        null,
        null,
        null,
        0,
        'USD',
      );
    });

    it('should forward impression with all fields populated', async () => {
      const revenue = new Money(3.25, 'EUR');
      const impression = new AdImpression(AdUnit.Rewarded, 'ironsource')
        .withAdNetwork('unity')
        .withPlacement('end_level')
        .withTestGroup('group_c')
        .withSegmentName('vip')
        .withInstanceName('video_1')
        .withBundleId('com.test.app')
        .withRevenue(revenue);

      await forwardAdImpression(impression);

      expect(mockNativeBridge.forwardAdImpression).toHaveBeenCalledWith(
        'rewarded',
        'ironsource',
        'unity',
        'end_level',
        'group_c',
        'vip',
        'video_1',
        'com.test.app',
        3.25,
        'EUR',
      );
    });

    it('should use default revenue values when revenue is null', async () => {
      const impression = new AdImpression(AdUnit.Interstitial, 'admob').withRevenue(null);

      await forwardAdImpression(impression);

      expect(mockNativeBridge.forwardAdImpression).toHaveBeenCalledWith(
        'interstitial',
        'admob',
        null,
        null,
        null,
        null,
        null,
        null,
        0,
        'USD',
      );
    });

    it('should use default revenue values when revenue is undefined', async () => {
      const impression = new AdImpression(AdUnit.Banner, 'admob');

      await forwardAdImpression(impression);

      const call = mockNativeBridge.forwardAdImpression.mock.calls[0];
      expect(call[8]).toBe(0);
      expect(call[9]).toBe('USD');
    });

    it('should convert adUnit to string', async () => {
      const impression = new AdImpression(AdUnit.RewardedInterstitial, 'admob');

      await forwardAdImpression(impression);

      const call = mockNativeBridge.forwardAdImpression.mock.calls[0];
      expect(call[0]).toBe('rewarded_interstitial');
      expect(typeof call[0]).toBe('string');
    });

    it('should handle native errors and throw JustTrackError', async () => {
      const impression = new AdImpression(AdUnit.Banner, 'admob');
      const nativeError = {
        code: 'ERR_AD_IMPRESSION',
        message: 'Failed to forward ad impression',
        userInfo: {},
      };
      mockNativeBridge.forwardAdImpression.mockRejectedValueOnce(nativeError);

      await expect(forwardAdImpression(impression)).rejects.toThrow(JustTrackError);
    });

    it('should return void on success', async () => {
      const impression = new AdImpression(AdUnit.Banner, 'admob');

      const result = await forwardAdImpression(impression);

      expect(result).toBeUndefined();
    });

    it('should handle different AdUnit types', async () => {
      const adUnits = [
        AdUnit.Banner,
        AdUnit.Interstitial,
        AdUnit.Rewarded,
        AdUnit.RewardedInterstitial,
        AdUnit.AppOpen,
        AdUnit.Native,
      ];

      for (const adUnit of adUnits) {
        resetAllMocks();
        const impression = new AdImpression(adUnit, 'test_sdk');
        await forwardAdImpression(impression);

        expect(mockNativeBridge.forwardAdImpression).toHaveBeenCalledTimes(1);
      }
    });

    it('should handle custom string adUnit', async () => {
      const impression = new AdImpression('custom_format', 'custom_sdk');

      await forwardAdImpression(impression);

      expect(mockNativeBridge.forwardAdImpression).toHaveBeenCalledWith(
        'custom_format',
        'custom_sdk',
        null,
        null,
        null,
        null,
        null,
        null,
        0,
        'USD',
      );
    });
  });
});
