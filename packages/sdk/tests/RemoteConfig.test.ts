import {
  RemoteConfig,
  remoteConfig,
  DEFAULT_MIN_FETCH_INTERVAL,
} from '../src/RemoteConfig';
import type {
  ExperimentAssignment,
  RemoteConfigSettings,
} from '../src/RemoteConfig';
import { mockNativeBridge, resetAllMocks } from './__mocks__/nativeBridge';
import { JustTrackError } from '../src/Error';

jest.mock('../src/native', () => {
  const { mockNativeBridge } =
    jest.requireActual<typeof import('./__mocks__/nativeBridge')>(
      './__mocks__/nativeBridge',
    );
  return mockNativeBridge;
});

describe('RemoteConfig', () => {
  let instance: RemoteConfig;

  beforeEach(() => {
    resetAllMocks();
    instance = new RemoteConfig();
  });

  describe('DEFAULT_MIN_FETCH_INTERVAL constant', () => {
    it('should be 86400 seconds (24 hours)', () => {
      expect(DEFAULT_MIN_FETCH_INTERVAL).toBe(86400);
    });
  });

  describe('remoteConfig singleton', () => {
    it('should export a singleton instance', () => {
      expect(remoteConfig).toBeInstanceOf(RemoteConfig);
    });

    it('should be the same instance across imports', () => {
      const instance1 = remoteConfig;
      const instance2 = remoteConfig;
      expect(instance1).toBe(instance2);
    });
  });

  describe('fetch', () => {
    it('should call native bridge remoteConfigFetch', async () => {
      await instance.fetch();

      expect(mockNativeBridge.remoteConfigFetch).toHaveBeenCalledTimes(1);
      expect(mockNativeBridge.remoteConfigFetch).toHaveBeenCalledWith();
    });

    it('should return void on success', async () => {
      const result = await instance.fetch();

      expect(result).toBeUndefined();
    });

    it('should handle native errors and throw JustTrackError', async () => {
      const nativeError = new Error('Fetch failed');
      mockNativeBridge.remoteConfigFetch.mockRejectedValueOnce(nativeError);

      await expect(instance.fetch()).rejects.toThrow(JustTrackError);

      mockNativeBridge.remoteConfigFetch.mockRejectedValueOnce(nativeError);

      await expect(instance.fetch()).rejects.toThrow('Fetch failed');
    });
  });

  describe('activate', () => {
    it('should call native bridge remoteConfigActivate with experiment IDs', async () => {
      const experimentIds = ['exp-123', 'exp-456'];

      await instance.activate(experimentIds);

      expect(mockNativeBridge.remoteConfigActivate).toHaveBeenCalledTimes(1);
      expect(mockNativeBridge.remoteConfigActivate).toHaveBeenCalledWith(
        experimentIds,
      );
    });

    it('should handle empty experiment IDs array', async () => {
      await instance.activate([]);

      expect(mockNativeBridge.remoteConfigActivate).toHaveBeenCalledWith([]);
    });

    it('should handle single experiment ID', async () => {
      await instance.activate(['single-exp']);

      expect(mockNativeBridge.remoteConfigActivate).toHaveBeenCalledWith([
        'single-exp',
      ]);
    });

    it('should return void on success', async () => {
      const result = await instance.activate(['exp-1']);

      expect(result).toBeUndefined();
    });

    it('should handle native errors and throw JustTrackError', async () => {
      const nativeError = new Error('Activation failed');
      mockNativeBridge.remoteConfigActivate.mockRejectedValueOnce(
        nativeError,
      );

      await expect(instance.activate(['exp-1'])).rejects.toThrow(
        JustTrackError,
      );

      mockNativeBridge.remoteConfigActivate.mockRejectedValueOnce(
        nativeError,
      );

      await expect(instance.activate(['exp-1'])).rejects.toThrow(
        'Activation failed',
      );
    });
  });

  describe('fetchAndActivate', () => {
    it('should call native bridge remoteConfigFetchAndActivate', async () => {
      await instance.fetchAndActivate();

      expect(
        mockNativeBridge.remoteConfigFetchAndActivate,
      ).toHaveBeenCalledTimes(1);
      expect(
        mockNativeBridge.remoteConfigFetchAndActivate,
      ).toHaveBeenCalledWith();
    });

    it('should return void on success', async () => {
      const result = await instance.fetchAndActivate();

      expect(result).toBeUndefined();
    });

    it('should handle native errors and throw JustTrackError', async () => {
      const nativeError = new Error('Fetch and activate failed');
      mockNativeBridge.remoteConfigFetchAndActivate.mockRejectedValueOnce(
        nativeError,
      );

      await expect(instance.fetchAndActivate()).rejects.toThrow(
        JustTrackError,
      );

      mockNativeBridge.remoteConfigFetchAndActivate.mockRejectedValueOnce(
        nativeError,
      );

      await expect(instance.fetchAndActivate()).rejects.toThrow(
        'Fetch and activate failed',
      );
    });
  });

  describe('setConfig', () => {
    it('should call native bridge with minFetchIntervalInSeconds', () => {
      const settings: RemoteConfigSettings = {
        minFetchIntervalInSeconds: 3600,
      };

      instance.setConfig(settings);

      expect(mockNativeBridge.remoteConfigSetConfig).toHaveBeenCalledTimes(1);
      expect(mockNativeBridge.remoteConfigSetConfig).toHaveBeenCalledWith(
        3600,
      );
    });

    it('should handle default fetch interval', () => {
      const settings: RemoteConfigSettings = {
        minFetchIntervalInSeconds: DEFAULT_MIN_FETCH_INTERVAL,
      };

      instance.setConfig(settings);

      expect(mockNativeBridge.remoteConfigSetConfig).toHaveBeenCalledWith(
        86400,
      );
    });

    it('should handle zero fetch interval', () => {
      const settings: RemoteConfigSettings = {
        minFetchIntervalInSeconds: 0,
      };

      instance.setConfig(settings);

      expect(mockNativeBridge.remoteConfigSetConfig).toHaveBeenCalledWith(0);
    });

    it('should return void', () => {
      const settings: RemoteConfigSettings = {
        minFetchIntervalInSeconds: 1800,
      };

      const result = instance.setConfig(settings);

      expect(result).toBeUndefined();
    });
  });

  describe('getAll', () => {
    it('should return all experiment assignments', () => {
      const assignments: ExperimentAssignment[] = [
        {
          experimentId: 'exp-1',
          configKey: 'feature_flag',
          configValue: 'true',
          isPending: false,
        },
        {
          experimentId: 'exp-2',
          configKey: 'color_scheme',
          configValue: 'dark',
          isPending: true,
        },
      ];

      mockNativeBridge.remoteConfigGetAll.mockReturnValueOnce(assignments);

      const result = instance.getAll();

      expect(mockNativeBridge.remoteConfigGetAll).toHaveBeenCalledTimes(1);
      expect(result).toEqual(assignments);
    });

    it('should return empty array when no assignments exist', () => {
      mockNativeBridge.remoteConfigGetAll.mockReturnValueOnce(null);

      const result = instance.getAll();

      expect(result).toEqual([]);
    });

    it('should return empty array when native bridge returns undefined', () => {
      mockNativeBridge.remoteConfigGetAll.mockReturnValueOnce(null);

      const result = instance.getAll();

      expect(result).toEqual([]);
    });

    it('should handle single assignment', () => {
      const assignment: ExperimentAssignment[] = [
        {
          experimentId: 'exp-single',
          configKey: 'test_key',
          configValue: 'value',
          isPending: false,
        },
      ];

      mockNativeBridge.remoteConfigGetAll.mockReturnValueOnce(assignment);

      const result = instance.getAll();

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(assignment[0]);
    });
  });

  describe('get', () => {
    it('should return assignment for given config key', () => {
      const assignment: ExperimentAssignment = {
        experimentId: 'exp-123',
        configKey: 'my_feature',
        configValue: 'enabled',
        isPending: false,
      };

      mockNativeBridge.remoteConfigGetAssignment.mockReturnValueOnce(
        assignment,
      );

      const result = instance.get('my_feature');

      expect(
        mockNativeBridge.remoteConfigGetAssignment,
      ).toHaveBeenCalledTimes(1);
      expect(mockNativeBridge.remoteConfigGetAssignment).toHaveBeenCalledWith(
        'my_feature',
      );
      expect(result).toEqual(assignment);
    });

    it('should return null when assignment not found', () => {
      mockNativeBridge.remoteConfigGetAssignment.mockReturnValueOnce(null);

      const result = instance.get('nonexistent_key');

      expect(result).toBeNull();
    });

    it('should return null when native bridge returns undefined', () => {
      mockNativeBridge.remoteConfigGetAssignment.mockReturnValueOnce(null);

      const result = instance.get('undefined_key');

      expect(result).toBeNull();
    });

    it('should handle pending assignments', () => {
      const assignment: ExperimentAssignment = {
        experimentId: 'exp-pending',
        configKey: 'pending_feature',
        configValue: 'test',
        isPending: true,
      };

      mockNativeBridge.remoteConfigGetAssignment.mockReturnValueOnce(
        assignment,
      );

      const result = instance.get('pending_feature');

      expect(result?.isPending).toBe(true);
    });
  });

  describe('getString', () => {
    it('should return string value for given config key', () => {
      mockNativeBridge.remoteConfigGetString.mockReturnValueOnce(
        'string_value',
      );

      const result = instance.getString('string_key');

      expect(mockNativeBridge.remoteConfigGetString).toHaveBeenCalledTimes(1);
      expect(mockNativeBridge.remoteConfigGetString).toHaveBeenCalledWith(
        'string_key',
      );
      expect(result).toBe('string_value');
    });

    it('should return null when value not found', () => {
      mockNativeBridge.remoteConfigGetString.mockReturnValueOnce(null);

      const result = instance.getString('nonexistent_key');

      expect(result).toBeNull();
    });

    it('should return null when native bridge returns undefined', () => {
      mockNativeBridge.remoteConfigGetString.mockReturnValueOnce(null);

      const result = instance.getString('undefined_key');

      expect(result).toBeNull();
    });

    it('should handle empty strings', () => {
      mockNativeBridge.remoteConfigGetString.mockReturnValueOnce('');

      const result = instance.getString('empty_key');

      expect(result).toBe('');
    });
  });

  describe('getBoolean', () => {
    it('should return boolean true value for given config key', () => {
      mockNativeBridge.remoteConfigGetBoolean.mockReturnValueOnce(true);

      const result = instance.getBoolean('bool_true_key');

      expect(mockNativeBridge.remoteConfigGetBoolean).toHaveBeenCalledTimes(1);
      expect(mockNativeBridge.remoteConfigGetBoolean).toHaveBeenCalledWith(
        'bool_true_key',
      );
      expect(result).toBe(true);
    });

    it('should return boolean false value for given config key', () => {
      mockNativeBridge.remoteConfigGetBoolean.mockReturnValueOnce(false);

      const result = instance.getBoolean('bool_false_key');

      expect(result).toBe(false);
    });

    it('should return null when value not found', () => {
      mockNativeBridge.remoteConfigGetBoolean.mockReturnValueOnce(null);

      const result = instance.getBoolean('nonexistent_key');

      expect(result).toBeNull();
    });

    it('should return null when native bridge returns undefined', () => {
      mockNativeBridge.remoteConfigGetBoolean.mockReturnValueOnce(null);

      const result = instance.getBoolean('undefined_key');

      expect(result).toBeNull();
    });

    it('should distinguish false from null', () => {
      mockNativeBridge.remoteConfigGetBoolean.mockReturnValueOnce(false);
      const falseResult = instance.getBoolean('false_key');

      mockNativeBridge.remoteConfigGetBoolean.mockReturnValueOnce(null);
      const nullResult = instance.getBoolean('null_key');

      expect(falseResult).toBe(false);
      expect(nullResult).toBeNull();
      expect(falseResult).not.toBe(nullResult);
    });
  });

  describe('getNumber', () => {
    it('should return numeric value for given config key', () => {
      mockNativeBridge.remoteConfigGetNumber.mockReturnValueOnce(42);

      const result = instance.getNumber('number_key');

      expect(mockNativeBridge.remoteConfigGetNumber).toHaveBeenCalledTimes(1);
      expect(mockNativeBridge.remoteConfigGetNumber).toHaveBeenCalledWith(
        'number_key',
      );
      expect(result).toBe(42);
    });

    it('should handle floating point numbers', () => {
      mockNativeBridge.remoteConfigGetNumber.mockReturnValueOnce(3.14);

      const result = instance.getNumber('float_key');

      expect(result).toBe(3.14);
    });

    it('should handle zero', () => {
      mockNativeBridge.remoteConfigGetNumber.mockReturnValueOnce(0);

      const result = instance.getNumber('zero_key');

      expect(result).toBe(0);
    });

    it('should handle negative numbers', () => {
      mockNativeBridge.remoteConfigGetNumber.mockReturnValueOnce(-100);

      const result = instance.getNumber('negative_key');

      expect(result).toBe(-100);
    });

    it('should return null when value not found', () => {
      mockNativeBridge.remoteConfigGetNumber.mockReturnValueOnce(null);

      const result = instance.getNumber('nonexistent_key');

      expect(result).toBeNull();
    });

    it('should return null when native bridge returns undefined', () => {
      mockNativeBridge.remoteConfigGetNumber.mockReturnValueOnce(null);

      const result = instance.getNumber('undefined_key');

      expect(result).toBeNull();
    });

    it('should distinguish zero from null', () => {
      mockNativeBridge.remoteConfigGetNumber.mockReturnValueOnce(0);
      const zeroResult = instance.getNumber('zero_key');

      mockNativeBridge.remoteConfigGetNumber.mockReturnValueOnce(null);
      const nullResult = instance.getNumber('null_key');

      expect(zeroResult).toBe(0);
      expect(nullResult).toBeNull();
      expect(zeroResult).not.toBe(nullResult);
    });
  });
});
