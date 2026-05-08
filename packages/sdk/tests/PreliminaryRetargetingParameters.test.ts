import {
  getPreliminaryRetargetingParameters,
  registerPreliminaryRetargetingParametersListener,
} from '../src/PreliminaryRetargetingParameters';
import { mockNativeBridge, resetAllMocks } from './__mocks__/nativeBridge';
import { JustTrackError } from '../src/Error';

jest.mock('../src/native', () => {
  const { mockNativeBridge } = jest.requireActual('./__mocks__/nativeBridge');
  return mockNativeBridge;
});

describe('PreliminaryRetargetingParameters', () => {
  beforeEach(() => {
    resetAllMocks();
  });

  describe('getPreliminaryRetargetingParameters', () => {
    it('should call native bridge and return preliminary retargeting parameters', async () => {
      const result = await getPreliminaryRetargetingParameters();

      expect(mockNativeBridge.getPreliminaryRetargetingParameters).toHaveBeenCalledTimes(1);
      expect(result).toBeDefined();
      expect(result).toHaveProperty('wasAlreadyInstalled', false);
      expect(result).toHaveProperty('uri', 'test://uri');
      expect(result).toHaveProperty('promotion', null);
      expect(result).toHaveProperty('parameters', {});
    });

    it('should return null when no preliminary retargeting parameters are available', async () => {
      mockNativeBridge.getPreliminaryRetargetingParameters.mockResolvedValueOnce(null);

      const result = await getPreliminaryRetargetingParameters();

      expect(result).toBeNull();
    });

    it('should return object with validate method', async () => {
      const result = await getPreliminaryRetargetingParameters();

      expect(result).not.toBeNull();
      expect(result).toHaveProperty('validate');
      expect(typeof result?.validate).toBe('function');
    });

    it('should return preliminary retargeting parameters with all fields populated', async () => {
      mockNativeBridge.getPreliminaryRetargetingParameters.mockResolvedValueOnce({
        callbackId: 42,
        wasAlreadyInstalled: true,
        uri: 'myapp://retarget?source=email',
        promotion: 'winter-sale',
        parameters: {
          source: 'email',
          campaign: 'winter',
        },
      });

      const result = await getPreliminaryRetargetingParameters();

      expect(result).toBeDefined();
      expect(result?.wasAlreadyInstalled).toBe(true);
      expect(result?.uri).toBe('myapp://retarget?source=email');
      expect(result?.promotion).toBe('winter-sale');
      expect(result?.parameters).toEqual({
        source: 'email',
        campaign: 'winter',
      });
    });

    it('should handle native errors and throw JustTrackError', async () => {
      const nativeError = {
        code: 'ERR_PRELIMINARY_RETARGETING',
        message: 'Failed to get preliminary retargeting parameters',
        userInfo: {},
      };
      mockNativeBridge.getPreliminaryRetargetingParameters.mockRejectedValueOnce(nativeError);

      await expect(getPreliminaryRetargetingParameters()).rejects.toThrow(JustTrackError);
    });

    it('should not include callbackId in returned object', async () => {
      mockNativeBridge.getPreliminaryRetargetingParameters.mockResolvedValueOnce({
        callbackId: 99,
        wasAlreadyInstalled: false,
        uri: 'test://uri',
        promotion: null,
        parameters: {},
      });

      const result = await getPreliminaryRetargetingParameters();

      expect(result).not.toHaveProperty('callbackId');
      expect(result).toHaveProperty('validate');
    });
  });

  describe('validate method', () => {
    it('should return a promise when validate is called', async () => {
      const result = await getPreliminaryRetargetingParameters();

      expect(result).not.toBeNull();
      const validatePromise = result?.validate();
      expect(validatePromise).toBeInstanceOf(Promise);
    });

    it('should allow calling validate multiple times on same object', async () => {
      const result = await getPreliminaryRetargetingParameters();

      expect(result).not.toBeNull();
      const promise1 = result?.validate();
      const promise2 = result?.validate();

      expect(promise1).toBe(promise2);
    });
  });

  describe('registerPreliminaryRetargetingParametersListener', () => {
    it('should return a subscription object with remove method', () => {
      const mockListener = jest.fn();

      const subscription = registerPreliminaryRetargetingParametersListener(mockListener);

      expect(subscription).toBeDefined();
      expect(subscription).toHaveProperty('remove');
      expect(typeof subscription.remove).toBe('function');
    });

    it('should allow registering multiple listeners', () => {
      const listener1 = jest.fn();
      const listener2 = jest.fn();

      const subscription1 = registerPreliminaryRetargetingParametersListener(listener1);
      const subscription2 = registerPreliminaryRetargetingParametersListener(listener2);

      expect(subscription1).toBeDefined();
      expect(subscription2).toBeDefined();
      expect(subscription1).not.toBe(subscription2);
    });

    it('should call remove on subscription to unsubscribe', () => {
      const mockListener = jest.fn();

      const subscription = registerPreliminaryRetargetingParametersListener(mockListener);

      expect(() => subscription.remove()).not.toThrow();
    });
  });
});
