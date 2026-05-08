import { getRetargetingParameters, registerRetargetingParametersListener } from '../src/RetargetingParameters';
import { mockNativeBridge, resetAllMocks } from './__mocks__/nativeBridge';
import { JustTrackError } from '../src/Error';

jest.mock('../src/native', () => {
  const { mockNativeBridge } = jest.requireActual('./__mocks__/nativeBridge');
  return mockNativeBridge;
});

describe('RetargetingParameters', () => {
  beforeEach(() => {
    resetAllMocks();
  });

  describe('getRetargetingParameters', () => {
    it('should call native bridge and return retargeting parameters', async () => {
      const result = await getRetargetingParameters();

      expect(mockNativeBridge.getRetargetingParameters).toHaveBeenCalledTimes(1);
      expect(result).toEqual({
        wasAlreadyInstalled: false,
        uri: 'test://uri',
        promotion: null,
        parameters: {},
      });
    });

    it('should return null when no retargeting parameters are available', async () => {
      mockNativeBridge.getRetargetingParameters.mockResolvedValueOnce(null);

      const result = await getRetargetingParameters();

      expect(result).toBeNull();
    });

    it('should return retargeting parameters with all fields populated', async () => {
      mockNativeBridge.getRetargetingParameters.mockResolvedValueOnce({
        wasAlreadyInstalled: true,
        uri: 'myapp://retarget?campaign=summer',
        promotion: 'summer-sale',
        parameters: {
          campaign: 'summer',
          source: 'email',
          medium: 'newsletter',
        },
      });

      const result = await getRetargetingParameters();

      expect(result).toEqual({
        wasAlreadyInstalled: true,
        uri: 'myapp://retarget?campaign=summer',
        promotion: 'summer-sale',
        parameters: {
          campaign: 'summer',
          source: 'email',
          medium: 'newsletter',
        },
      });
    });

    it('should return retargeting parameters with empty parameters map', async () => {
      mockNativeBridge.getRetargetingParameters.mockResolvedValueOnce({
        wasAlreadyInstalled: false,
        uri: 'myapp://open',
        promotion: null,
        parameters: {},
      });

      const result = await getRetargetingParameters();

      expect(result?.parameters).toEqual({});
    });

    it('should handle native errors and throw JustTrackError', async () => {
      const nativeError = {
        code: 'ERR_RETARGETING',
        message: 'Failed to get retargeting parameters',
        userInfo: {},
      };
      mockNativeBridge.getRetargetingParameters.mockRejectedValueOnce(nativeError);

      await expect(getRetargetingParameters()).rejects.toThrow(JustTrackError);
    });
  });

  describe('registerRetargetingParametersListener', () => {
    it('should return a subscription object with remove method', () => {
      const mockListener = jest.fn();

      const subscription = registerRetargetingParametersListener(mockListener);

      expect(subscription).toBeDefined();
      expect(subscription).toHaveProperty('remove');
      expect(typeof subscription.remove).toBe('function');
    });

    it('should allow registering multiple listeners', () => {
      const listener1 = jest.fn();
      const listener2 = jest.fn();

      const subscription1 = registerRetargetingParametersListener(listener1);
      const subscription2 = registerRetargetingParametersListener(listener2);

      expect(subscription1).toBeDefined();
      expect(subscription2).toBeDefined();
      expect(subscription1).not.toBe(subscription2);
    });

    it('should call remove on subscription to unsubscribe', () => {
      const mockListener = jest.fn();

      const subscription = registerRetargetingParametersListener(mockListener);

      expect(() => subscription.remove()).not.toThrow();
    });
  });
});
