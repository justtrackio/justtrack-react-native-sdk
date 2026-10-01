import { JusttrackSdkBuilder } from '../src/index';
import { mockNativeBridge, resetAllMocks } from './__mocks__/nativeBridge';

jest.mock('../src/native', () => {
  const { mockNativeBridge } = jest.requireActual('./__mocks__/nativeBridge');
  return mockNativeBridge;
});

describe('JusttrackSdkBuilder', () => {
  beforeEach(() => {
    resetAllMocks();
  });

  describe('constructor', () => {
    it('should create a builder instance with an API token', () => {
      const builder = new JusttrackSdkBuilder('test-api-token');
      expect(builder).toBeInstanceOf(JusttrackSdkBuilder);
    });
  });

  describe('builder methods', () => {
    it('should set application id', () => {
      const builder = new JusttrackSdkBuilder('test-token').withApplicationId('com.test.app');
      expect(builder).toBeInstanceOf(JusttrackSdkBuilder);
    });

    it('should set application version', () => {
      const builder = new JusttrackSdkBuilder('test-token').withApplicationVersion('1.0.0', '1');
      expect(builder).toBeInstanceOf(JusttrackSdkBuilder);
    });

    it('should set user id', () => {
      const builder = new JusttrackSdkBuilder('test-token').withUserId('user-123');
      expect(builder).toBeInstanceOf(JusttrackSdkBuilder);
    });

    it('should set tracking id and provider', () => {
      const builder = new JusttrackSdkBuilder('test-token').withTrackingId('tracking-id', 'provider');
      expect(builder).toBeInstanceOf(JusttrackSdkBuilder);
    });

    it('should chain multiple builder methods', () => {
      const builder = new JusttrackSdkBuilder('test-token')
        .withApplicationId('com.test.app')
        .withUserId('user-123')
        .withLoggingEnabled(true);
      expect(builder).toBeInstanceOf(JusttrackSdkBuilder);
    });
  });

  describe('withServerUrl', () => {
    it('should accept valid https URL', () => {
      const builder = new JusttrackSdkBuilder('test-token').withServerUrl('https://example.com');
      expect(builder).toBeInstanceOf(JusttrackSdkBuilder);
    });

    it('should accept valid http URL', () => {
      const builder = new JusttrackSdkBuilder('test-token').withServerUrl('http://localhost:3000');
      expect(builder).toBeInstanceOf(JusttrackSdkBuilder);
    });

    it('should throw error for invalid URL', () => {
      expect(() => {
        new JusttrackSdkBuilder('test-token').withServerUrl('invalid-url');
      }).toThrow('Invalid server URL format');
    });

    it('should throw error for URL without scheme', () => {
      expect(() => {
        new JusttrackSdkBuilder('test-token').withServerUrl('example.com');
      }).toThrow('Invalid server URL format');
    });
  });

  describe('initialize', () => {
    it('should call native bridge initSdk with correct parameters', async () => {
      const builder = new JusttrackSdkBuilder('test-api-token')
        .withApplicationId('com.test.app')
        .withUserId('user-123');

      await builder.initialize();

      expect(mockNativeBridge.initSdk).toHaveBeenCalledWith(
        'test-api-token',
        'com.test.app',
        null,
        null,
        null,
        null,
        -1,
        -1,
        -2,
        'user-123',
        true,
        false,
        false,
        null,
        false,
      );
    });

    it('should call native bridge with all custom parameters', async () => {
      const builder = new JusttrackSdkBuilder('test-api-token')
        .withApplicationId('com.test.app')
        .withApplicationVersion('1.0.0', '1')
        .withUserId('user-123')
        .withTrackingId('tracking-id', 'provider')
        .withInactivityTimeFrameHours(24)
        .withReAttributionTimeFrameDays(7)
        .withReFetchReAttributionDelaySeconds(10)
        .withAutomaticInAppPurchaseTracking(false)
        .withManualStart(true)
        .withLoggingEnabled(true)
        .withServerUrl('https://example.com')
        .withEnableConnectionTracking(true);

      await builder.initialize();

      expect(mockNativeBridge.initSdk).toHaveBeenCalledWith(
        'test-api-token',
        'com.test.app',
        '1.0.0',
        '1',
        'tracking-id',
        'provider',
        24,
        7,
        10,
        'user-123',
        false,
        true,
        true,
        'https://example.com',
        true,
      );
    });
  });
});
