import {
  Unit,
  isUnit,
  TimeUnitGroup,
  Dimension,
  JtProgressionEvent,
  JtResourceEvent,
  JtPurchaseEvent,
  JtAdEvent,
  JtLoginEvent,
} from '../src/Constants';

jest.mock('../src/native', () => {
  const { mockNativeBridge } = jest.requireActual('./__mocks__/nativeBridge');
  return mockNativeBridge;
});

describe('Constants', () => {
  describe('Unit enum', () => {
    it('should have Count value', () => {
      expect(Unit.Count).toBe('count');
    });

    it('should have Milliseconds value', () => {
      expect(Unit.Milliseconds).toBe('milliseconds');
    });

    it('should have Seconds value', () => {
      expect(Unit.Seconds).toBe('seconds');
    });
  });

  describe('isUnit function', () => {
    it('should return true for Unit.Count', () => {
      expect(isUnit(Unit.Count)).toBe(true);
    });

    it('should return true for Unit.Milliseconds', () => {
      expect(isUnit(Unit.Milliseconds)).toBe(true);
    });

    it('should return true for Unit.Seconds', () => {
      expect(isUnit(Unit.Seconds)).toBe(true);
    });

    it('should return false for invalid unit string', () => {
      expect(isUnit('invalid')).toBe(false);
    });

    it('should return false for null', () => {
      expect(isUnit(null)).toBe(false);
    });

    it('should return false for undefined', () => {
      expect(isUnit(undefined)).toBe(false);
    });

    it('should return false for number', () => {
      expect(isUnit(123)).toBe(false);
    });

    it('should return false for object', () => {
      expect(isUnit({})).toBe(false);
    });
  });

  describe('TimeUnitGroup enum', () => {
    it('should have Milliseconds value matching Unit', () => {
      expect(TimeUnitGroup.Milliseconds).toBe(Unit.Milliseconds);
    });

    it('should have Seconds value matching Unit', () => {
      expect(TimeUnitGroup.Seconds).toBe(Unit.Seconds);
    });
  });

  describe('Dimension constants', () => {
    it('should have JT_ACTION dimension', () => {
      expect(Dimension.JT_ACTION).toBe('jt_action');
    });

    it('should have JT_PROGRESSION_1 dimension', () => {
      expect(Dimension.JT_PROGRESSION_1).toBe('jt_progression_1');
    });

    it('should have all predefined dimensions', () => {
      expect(Dimension.JT_AD_NETWORK).toBe('jt_ad_network');
      expect(Dimension.JT_PRODUCT_ID).toBe('jt_product_id');
      expect(Dimension.JT_ITEM_NAME).toBe('jt_item_name');
    });
  });

  describe('JtProgressionEvent', () => {
    it('should create event with action only', () => {
      const event = new JtProgressionEvent('start');

      expect(event.getName()).toBe('jt_progression');
      expect(event.getDimensions()).toHaveProperty('jt_action', 'start');
    });

    it('should create event with literal progression action', () => {
      const event = new JtProgressionEvent('complete');

      expect(event.getDimensions()).toHaveProperty('jt_action', 'complete');
    });

    it('should create event with all progression levels', () => {
      const event = new JtProgressionEvent('complete', 'level', 'stage', 'substage');

      expect(event.getDimensions()).toHaveProperty('jt_progression_1', 'level');
      expect(event.getDimensions()).toHaveProperty('jt_progression_2', 'stage');
      expect(event.getDimensions()).toHaveProperty('jt_progression_3', 'substage');
    });

    it('should create event with duration and unit', () => {
      const event = new JtProgressionEvent('complete', 'level', undefined, undefined, 5000, TimeUnitGroup.Milliseconds);

      const value = event.getValue();
      expect(value).not.toBeNull();
      expect(value?.value).toBe(5000);
      if (value && 'unit' in value) {
        expect(value.unit).toBe(Unit.Milliseconds);
      }
    });

    it('should create event with seconds duration', () => {
      const event = new JtProgressionEvent('complete', 'level', undefined, undefined, 120, TimeUnitGroup.Seconds);

      const value = event.getValue();
      expect(value).not.toBeNull();
      expect(value?.value).toBe(120);
      if (value && 'unit' in value) {
        expect(value.unit).toBe(Unit.Seconds);
      }
    });

    it('should create event without value when duration not provided', () => {
      const event = new JtProgressionEvent('start', 'level');

      expect(event.getValue()).toBeNull();
    });

    it('should handle partial progression levels', () => {
      const event = new JtProgressionEvent('complete', 'level', 'stage');

      expect(event.getDimensions()).toHaveProperty('jt_progression_1', 'level');
      expect(event.getDimensions()).toHaveProperty('jt_progression_2', 'stage');
      expect(event.getDimensions()).not.toHaveProperty('jt_progression_3');
    });
  });

  describe('JtResourceEvent', () => {
    it('should create resource event with gain action', () => {
      const event = new JtResourceEvent('gain', 'gold', undefined, undefined, 100);

      expect(event.getName()).toBe('jt_resource');
      expect(event.getDimensions()).toHaveProperty('jt_action', 'gain');
      expect(event.getDimensions()).toHaveProperty('jt_item_type', 'gold');
      const value = event.getValue();
      expect(value).not.toBeNull();
      expect(value?.value).toBe(100);
      if (value && 'unit' in value) {
        expect(value.unit).toBe(Unit.Count);
      }
    });

    it('should create resource event with sink action', () => {
      const event = new JtResourceEvent('sink', 'gems', undefined, undefined, 50);

      expect(event.getDimensions()).toHaveProperty('jt_action', 'sink');
      expect(event.getDimensions()).toHaveProperty('jt_item_type', 'gems');
      expect(event.getValue()?.value).toBe(50);
    });

    it('should create resource event with string action', () => {
      const event = new JtResourceEvent('custom_action', 'coins');

      expect(event.getDimensions()).toHaveProperty('jt_action', 'custom_action');
    });

    it('should create resource event with all parameters', () => {
      const event = new JtResourceEvent('gain', 'weapon', 'sword', 'sword_001', 1);

      expect(event.getDimensions()).toHaveProperty('jt_item_type', 'weapon');
      expect(event.getDimensions()).toHaveProperty('jt_item_name', 'sword');
      expect(event.getDimensions()).toHaveProperty('jt_item_id', 'sword_001');
      expect(event.getValue()?.value).toBe(1);
    });

    it('should create resource event without count', () => {
      const event = new JtResourceEvent('gain', 'gold');

      expect(event.getValue()).toBeNull();
    });
  });

  describe('JtPurchaseEvent', () => {
    it('should create purchase event with basic info', () => {
      const event = new JtPurchaseEvent('add_to_cart', 'item_pack_1', undefined, 'premium_pack');

      expect(event.getName()).toBe('jt_purchase');
      expect(event.getDimensions()).toHaveProperty('jt_action', 'add_to_cart');
      expect(event.getDimensions()).toHaveProperty('jt_product_id', 'item_pack_1');
      expect(event.getDimensions()).toHaveProperty('jt_product_type', 'premium_pack');
    });

    it('should create purchase event with token', () => {
      const event = new JtPurchaseEvent('purchase', 'gold_pack', 'token_xyz123', 'currency', 1);

      const value = event.getValue();
      expect(value).not.toBeNull();
      expect(value?.value).toBe(1);
      if (value && 'unit' in value) {
        expect(value.unit).toBe(Unit.Count);
      }
    });

    it('should create purchase event without token and count', () => {
      const event = new JtPurchaseEvent('select', 'starter_pack', undefined, 'bundle');

      expect(event.getDimensions()).not.toHaveProperty('jt_token');
      expect(event.getValue()).toBeNull();
    });

    it('should create purchase event with JtPurchaseAction click', () => {
      const event = new JtPurchaseEvent('click', 'item_pack_1', undefined, 'premium_pack');

      expect(event.getName()).toBe('jt_purchase');
      expect(event.getDimensions()).toHaveProperty('jt_action', 'click');
      expect(event.getDimensions()).toHaveProperty('jt_product_id', 'item_pack_1');
      expect(event.getDimensions()).toHaveProperty('jt_product_type', 'premium_pack');
    });

    it('should create purchase event with JtPurchaseAction view', () => {
      const event = new JtPurchaseEvent('view', 'gold_pack', 'token_abc', 'currency', 5);

      expect(event.getName()).toBe('jt_purchase');
      expect(event.getDimensions()).toHaveProperty('jt_action', 'view');
      expect(event.getDimensions()).toHaveProperty('jt_product_id', 'gold_pack');
      expect(event.getDimensions()).toHaveProperty('jt_token', 'token_abc');
      expect(event.getDimensions()).toHaveProperty('jt_product_type', 'currency');
      const value = event.getValue();
      expect(value).not.toBeNull();
      expect(value?.value).toBe(5);
      if (value && 'unit' in value) {
        expect(value.unit).toBe(Unit.Count);
      }
    });
  });

  describe('JtAdEvent', () => {
    it('should create ad event with action only', () => {
      const event = new JtAdEvent('show');

      expect(event.getName()).toBe('jt_ad');
      expect(event.getDimensions()).toHaveProperty('jt_action', 'show');
    });

    it('should create ad event with all parameters', () => {
      const event = new JtAdEvent(
        'impression',
        'com.advertiser.app',
        'instance_1',
        'google',
        'main_menu',
        'admob',
        'segment_a',
        'banner',
        'test_group_1',
        30000,
        TimeUnitGroup.Milliseconds,
      );

      expect(event.getDimensions()).toHaveProperty('jt_action', 'impression');
      expect(event.getDimensions()).toHaveProperty('jt_ad_bundle_id', 'com.advertiser.app');
      expect(event.getDimensions()).toHaveProperty('jt_ad_instance_name', 'instance_1');
      expect(event.getDimensions()).toHaveProperty('jt_ad_network', 'google');
      expect(event.getDimensions()).toHaveProperty('jt_ad_placement', 'main_menu');
      expect(event.getDimensions()).toHaveProperty('jt_ad_sdk', 'admob');
      expect(event.getDimensions()).toHaveProperty('jt_ad_segment', 'segment_a');
      expect(event.getDimensions()).toHaveProperty('jt_ad_unit', 'banner');
      const value = event.getValue();
      expect(value).not.toBeNull();
      expect(value?.value).toBe(30000);
      if (value && 'unit' in value) {
        expect(value.unit).toBe(Unit.Milliseconds);
      }
    });

    it('should create ad event with string ad unit', () => {
      const event = new JtAdEvent(
        'click',
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        'custom_unit',
      );

      expect(event.getDimensions()).toHaveProperty('jt_ad_unit', 'custom_unit');
    });

    it('should create ad event with duration and unit', () => {
      const event = new JtAdEvent(
        'show',
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        15,
        TimeUnitGroup.Seconds,
      );

      const value = event.getValue();
      expect(value).not.toBeNull();
      expect(value?.value).toBe(15);
      if (value && 'unit' in value) {
        expect(value.unit).toBe(Unit.Seconds);
      }
    });

    it('should create ad event without value when duration not provided', () => {
      const event = new JtAdEvent('show');

      expect(event.getValue()).toBeNull();
    });

    it('should handle different ad unit types', () => {
      const bannerEvent = new JtAdEvent(
        'show',
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        'banner',
      );
      const interstitialEvent = new JtAdEvent(
        'show',
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        'interstitial',
      );
      const rewardedEvent = new JtAdEvent(
        'show',
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        'rewarded',
      );

      expect(bannerEvent.getDimensions()).toHaveProperty('jt_ad_unit', 'banner');
      expect(interstitialEvent.getDimensions()).toHaveProperty('jt_ad_unit', 'interstitial');
      expect(rewardedEvent.getDimensions()).toHaveProperty('jt_ad_unit', 'rewarded');
    });
  });

  describe('JtLoginEvent', () => {
    it('should create login event with action only', () => {
      const event = new JtLoginEvent('login');

      expect(event.getName()).toBe('jt_login');
      expect(event.getDimensions()).toHaveProperty('jt_action', 'login');
    });

    it('should create login event with action and method', () => {
      const event = new JtLoginEvent('login', 'email');

      expect(event.getDimensions()).toHaveProperty('jt_action', 'login');
      expect(event.getDimensions()).toHaveProperty('jt_method', 'email');
    });

    it('should create login event with different methods', () => {
      const emailEvent = new JtLoginEvent('login', 'email');
      const googleEvent = new JtLoginEvent('login', 'google');
      const facebookEvent = new JtLoginEvent('login', 'facebook');

      expect(emailEvent.getDimensions()).toHaveProperty('jt_method', 'email');
      expect(googleEvent.getDimensions()).toHaveProperty('jt_method', 'google');
      expect(facebookEvent.getDimensions()).toHaveProperty('jt_method', 'facebook');
    });
  });
});
