import { AppEvent, Value, Money, track, publishEvent } from '../src/PublishEvent';
import { Unit } from '../src/Constants';
import { mockNativeBridge, resetAllMocks } from './__mocks__/nativeBridge';

jest.mock('../src/native', () => {
  const { mockNativeBridge } = jest.requireActual('./__mocks__/nativeBridge');
  return mockNativeBridge;
});

describe('PublishEvent', () => {
  beforeEach(() => {
    resetAllMocks();
  });

  describe('Value', () => {
    it('should create a Value instance with number and unit', () => {
      const value = new Value(100, Unit.Count);
      expect(value.value).toBe(100);
      expect(value.unit).toBe(Unit.Count);
    });
  });

  describe('Money', () => {
    it('should create a Money instance with amount and currency', () => {
      const money = new Money(9.99, 'USD');
      expect(money.value).toBe(9.99);
      expect(money.currency).toBe('USD');
    });
  });

  describe('AppEvent', () => {
    it('should create an event with name only', () => {
      const event = new AppEvent('test_event');
      expect(event.getName()).toBe('test_event');
      expect(event.getValue()).toBeNull();
      expect(event.getDimensions()).toEqual({});
    });

    it('should create an event with name and Value', () => {
      const value = new Value(100, Unit.Count);
      const event = new AppEvent('test_event', value);
      expect(event.getName()).toBe('test_event');
      expect(event.getValue()).toBe(value);
    });

    it('should create an event with name and Money', () => {
      const money = new Money(9.99, 'USD');
      const event = new AppEvent('purchase', money);
      expect(event.getName()).toBe('purchase');
      expect(event.getValue()).toBe(money);
    });

    it('should add dimensions to event', () => {
      const event = new AppEvent('test_event').addDimension('key1', 'value1').addDimension('key2', 'value2');

      expect(event.getDimensions()).toEqual({
        key1: 'value1',
        key2: 'value2',
      });
    });

    it('should remove dimensions from event', () => {
      const event = new AppEvent('test_event')
        .addDimension('key1', 'value1')
        .addDimension('key2', 'value2')
        .removeDimension('key1');

      expect(event.getDimensions()).toEqual({
        key2: 'value2',
      });
    });

    it('should remove dimension when value is undefined', () => {
      const event = new AppEvent('test_event')
        .addDimension('key1', 'value1')
        .addDimension('key1', undefined);

      expect(event.getDimensions()).toEqual({});
    });

    it('should set value on event', () => {
      const event = new AppEvent('test_event');
      const value = new Value(50, Unit.Seconds);
      event.setValue(value);

      expect(event.getValue()).toBe(value);
    });

    it('should set value to null', () => {
      const event = new AppEvent('test_event', new Value(100, Unit.Count));
      event.setValue(null);

      expect(event.getValue()).toBeNull();
    });
  });

  describe('track', () => {
    it('should track event with string name', async () => {
      const result = track('test_event');
      await result.promise;

      expect(mockNativeBridge.publishEvent).toHaveBeenCalledWith('test_event', {}, 0, null, null);
    });

    it('should track event with AppEvent', async () => {
      const event = new AppEvent('test_event');
      const result = track(event);
      await result.promise;

      expect(mockNativeBridge.publishEvent).toHaveBeenCalledWith('test_event', {}, 0, null, null);
    });

    it('should track event with dimensions', async () => {
      const result = track('test_event', { key1: 'value1', key2: 'value2' });
      await result.promise;

      expect(mockNativeBridge.publishEvent).toHaveBeenCalledWith(
        'test_event',
        { key1: 'value1', key2: 'value2' },
        0,
        null,
        null,
      );
    });

    it('should track event with Value', async () => {
      const value = new Value(100, Unit.Count);
      const result = track('test_event', {}, value);
      await result.promise;

      expect(mockNativeBridge.publishEvent).toHaveBeenCalledWith('test_event', {}, 100, Unit.Count, null);
    });

    it('should track event with Money', async () => {
      const money = new Money(9.99, 'USD');
      const result = track('test_event', {}, money);
      await result.promise;

      expect(mockNativeBridge.publishEvent).toHaveBeenCalledWith('test_event', {}, 9.99, null, 'USD');
    });

    it('should track AppEvent with dimensions and Value', async () => {
      const value = new Value(50, Unit.Seconds);
      const event = new AppEvent('test_event', value).addDimension('level', '10');
      const result = track(event);
      await result.promise;

      expect(mockNativeBridge.publishEvent).toHaveBeenCalledWith('test_event', { level: '10' }, 50, Unit.Seconds, null);
    });

    it('should track AppEvent with dimensions and Money', async () => {
      const money = new Money(19.99, 'EUR');
      const event = new AppEvent('purchase', money).addDimension('item_id', 'abc123');
      const result = track(event);
      await result.promise;

      expect(mockNativeBridge.publishEvent).toHaveBeenCalledWith('purchase', { item_id: 'abc123' }, 19.99, null, 'EUR');
    });
  });

  describe('publishEvent (deprecated)', () => {
    it('should handle string event name', async () => {
      await publishEvent('legacy_event');

      expect(mockNativeBridge.publishEvent).toHaveBeenCalledTimes(1);
      expect(mockNativeBridge.publishEvent).toHaveBeenCalledWith('legacy_event', {}, 0, null, null);
    });

    it('should handle AppEvent object', async () => {
      const event = new AppEvent('legacy_app_event');
      await publishEvent(event);

      expect(mockNativeBridge.publishEvent).toHaveBeenCalledTimes(1);
      expect(mockNativeBridge.publishEvent).toHaveBeenCalledWith('legacy_app_event', {}, 0, null, null);
    });

    it('should handle AppEvent with dimensions and value', async () => {
      const value = new Value(50, Unit.Count);
      const event = new AppEvent('complex_event', value).addDimension('source', 'test');
      await publishEvent(event);

      expect(mockNativeBridge.publishEvent).toHaveBeenCalledWith('complex_event', { source: 'test' }, 50, Unit.Count, null);
    });
  });
});
