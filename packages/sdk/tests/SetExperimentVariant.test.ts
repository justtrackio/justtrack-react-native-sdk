import { setExperimentVariant } from '../src/SetExperimentVariant';
import { mockNativeBridge, resetAllMocks } from './__mocks__/nativeBridge';
import { JustTrackError } from '../src/Error';

jest.mock('../src/native', () => {
  const { mockNativeBridge } = jest.requireActual('./__mocks__/nativeBridge');
  return mockNativeBridge;
});

describe('SetExperimentVariant', () => {
  beforeEach(() => {
    resetAllMocks();
    jest.spyOn(Date, 'now').mockReturnValue(1234567890);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('setExperimentVariant', () => {
    it('should call native bridge with experiment, variant, tags, and provided timestamp', async () => {
      await setExperimentVariant('test-experiment', 'variant-a', ['tag1', 'tag2'], 9999999999);

      expect(mockNativeBridge.setExperimentVariant).toHaveBeenCalledTimes(1);
      expect(mockNativeBridge.setExperimentVariant).toHaveBeenCalledWith(
        'test-experiment',
        'variant-a',
        ['tag1', 'tag2'],
        9999999999,
      );
    });

    it('should use Date.now() when happenedAtMs is null', async () => {
      await setExperimentVariant('test-experiment', 'variant-b', null, null);

      expect(mockNativeBridge.setExperimentVariant).toHaveBeenCalledTimes(1);
      expect(mockNativeBridge.setExperimentVariant).toHaveBeenCalledWith(
        'test-experiment',
        'variant-b',
        null,
        1234567890,
      );
    });

    it('should call native bridge with empty tags array', async () => {
      await setExperimentVariant('test-experiment', 'variant-c', [], 5555555555);

      expect(mockNativeBridge.setExperimentVariant).toHaveBeenCalledWith(
        'test-experiment',
        'variant-c',
        [],
        5555555555,
      );
    });

    it('should call native bridge with maximum 5 tags', async () => {
      const tags = ['tag1', 'tag2', 'tag3', 'tag4', 'tag5'];

      await setExperimentVariant('ab-test', 'control', tags, 8888888888);

      expect(mockNativeBridge.setExperimentVariant).toHaveBeenCalledWith('ab-test', 'control', tags, 8888888888);
    });

    it('should handle different experiment and variant names', async () => {
      await setExperimentVariant('onboarding-flow', 'new-design', ['mobile', 'ios'], 7777777777);

      expect(mockNativeBridge.setExperimentVariant).toHaveBeenCalledWith(
        'onboarding-flow',
        'new-design',
        ['mobile', 'ios'],
        7777777777,
      );
    });

    it('should convert timestamp to Number when provided', async () => {
      const timestamp = 1234567890123;

      await setExperimentVariant('test', 'variant', null, timestamp);

      expect(mockNativeBridge.setExperimentVariant).toHaveBeenCalledWith('test', 'variant', null, 1234567890123);
    });

    it('should handle native errors and throw JustTrackError', async () => {
      const nativeError = {
        code: 'ERR_EXPERIMENT',
        message: 'Failed to set experiment variant',
        userInfo: {},
      };
      mockNativeBridge.setExperimentVariant.mockRejectedValueOnce(nativeError);

      await expect(setExperimentVariant('test', 'variant', null, null)).rejects.toThrow(JustTrackError);
    });

    it('should return void on success', async () => {
      const result = await setExperimentVariant('test', 'variant', null, Date.now());

      expect(result).toBeUndefined();
    });

    it('should handle multiple calls with different parameters', async () => {
      await setExperimentVariant('exp1', 'var1', ['tag-a'], 1111111111);
      await setExperimentVariant('exp2', 'var2', ['tag-b', 'tag-c'], null);
      await setExperimentVariant('exp3', 'var3', null, 3333333333);

      expect(mockNativeBridge.setExperimentVariant).toHaveBeenCalledTimes(3);
      expect(mockNativeBridge.setExperimentVariant).toHaveBeenNthCalledWith(1, 'exp1', 'var1', ['tag-a'], 1111111111);
      expect(mockNativeBridge.setExperimentVariant).toHaveBeenNthCalledWith(
        2,
        'exp2',
        'var2',
        ['tag-b', 'tag-c'],
        1234567890,
      );
      expect(mockNativeBridge.setExperimentVariant).toHaveBeenNthCalledWith(3, 'exp3', 'var3', null, 3333333333);
    });
  });
});
