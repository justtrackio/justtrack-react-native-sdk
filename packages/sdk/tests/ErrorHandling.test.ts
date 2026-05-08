import { rethrowNativeError } from '../src/ErrorHandling';
import { JustTrackError } from '../src/Error';

describe('ErrorHandling', () => {
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  describe('rethrowNativeError', () => {
    it('should convert native error to JustTrackError and throw', () => {
      const nativeError = new Error('Native bridge failed');

      expect(() => rethrowNativeError(nativeError, 'testMethod')).toThrow(JustTrackError);
    });

    it('should log error with method name', () => {
      const nativeError = new Error('Native bridge failed');

      try {
        rethrowNativeError(nativeError, 'testMethod');
      } catch {
        // Expected to throw
      }

      expect(consoleErrorSpy).toHaveBeenCalledWith(expect.stringContaining('JustTrackSdk::testMethod failed:'));
    });

    it('should convert string error to JustTrackError', () => {
      const nativeError = 'String error message';

      expect(() => rethrowNativeError(nativeError, 'testMethod')).toThrow(JustTrackError);
    });

    it('should convert error object to JustTrackError', () => {
      const nativeError = { code: 'ERR_NATIVE', message: 'Native error', userInfo: {} };

      expect(() => rethrowNativeError(nativeError, 'testMethod')).toThrow(JustTrackError);
    });

    it('should handle error object with code and userInfo', () => {
      const nativeError = {
        code: 'ERR_NETWORK',
        message: 'Network connection failed',
        userInfo: { details: 'timeout' },
      };

      try {
        rethrowNativeError(nativeError, 'testMethod');
      } catch (error) {
        expect(error).toBeInstanceOf(JustTrackError);
        expect((error as JustTrackError).code).toBe('ERR_NETWORK');
        expect((error as JustTrackError).message).toBe('Network connection failed');
      }
    });

    it('should preserve error message in thrown error', () => {
      const nativeError = new Error('Specific error message');

      try {
        rethrowNativeError(nativeError, 'testMethod');
      } catch (error) {
        expect(error).toBeInstanceOf(JustTrackError);
        expect((error as JustTrackError).message).toBe('Specific error message');
      }
    });

    it('should log the converted JustTrackError', () => {
      const nativeError = new Error('Test error');

      try {
        rethrowNativeError(nativeError, 'getAttribution');
      } catch {
        // Expected to throw
      }

      expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
      const loggedMessage = consoleErrorSpy.mock.calls[0][0];
      expect(loggedMessage).toContain('JustTrackSdk::getAttribution failed:');
      expect(loggedMessage).toContain('Test error');
    });
  });
});
