import { JustTrackError } from '../src/Error';

describe('JustTrackError', () => {
  describe('constructor', () => {
    it('should create error with code, message, and stack', () => {
      const error = new JustTrackError('ERR001', 'Test error message', ['stack line 1', 'stack line 2'], undefined);

      expect(error).toBeInstanceOf(Error);
      expect(error.code).toBe('ERR001');
      expect(error.message).toBe('Test error message');
      expect(error.nativeStack).toEqual(['stack line 1', 'stack line 2']);
      expect(error.userInfo).toBeUndefined();
    });

    it('should create error with userInfo', () => {
      const userInfo = { key: 'value', detail: 'extra info' };
      const error = new JustTrackError('ERR002', 'Error with userInfo', [], userInfo);

      expect(error.userInfo).toEqual(userInfo);
    });

    it('should format native stack elements from objects', () => {
      const nativeStack = [
        {
          class: 'TestClass',
          methodName: 'testMethod',
          file: 'TestFile.java',
          lineNumber: 42,
        },
        {
          class: 'AnotherClass',
          methodName: 'anotherMethod',
          file: 'AnotherFile.kt',
          lineNumber: 123,
        },
      ];

      const error = new JustTrackError('ERR003', 'Stack format test', nativeStack, undefined);

      expect(error.nativeStack).toEqual([
        'TestClass.testMethod (TestFile.java:42)',
        'AnotherClass.anotherMethod (AnotherFile.kt:123)',
      ]);
    });

    it('should handle mixed string and object stack elements', () => {
      const nativeStack = [
        'plain string stack line',
        {
          class: 'TestClass',
          methodName: 'testMethod',
          file: 'TestFile.java',
          lineNumber: 42,
        },
      ];

      const error = new JustTrackError('ERR004', 'Mixed stack test', nativeStack, undefined);

      expect(error.nativeStack).toEqual(['plain string stack line', 'TestClass.testMethod (TestFile.java:42)']);
    });
  });

  describe('toString', () => {
    it('should format error message with stack traces', () => {
      const error = new JustTrackError('ERR005', 'Test error', ['stack line 1', 'stack line 2'], undefined);

      const errorString = error.toString();

      expect(errorString).toContain('Error: Test error');
      expect(errorString).toContain('at stack line 1');
      expect(errorString).toContain('at stack line 2');
    });

    it('should format error with empty stack', () => {
      const error = new JustTrackError('ERR006', 'Test error', [], undefined);

      const errorString = error.toString();

      expect(errorString).toBe('Error: Test error');
    });
  });

  describe('fromNativeError', () => {
    it('should create JustTrackError from Android native error', () => {
      const nativeError = {
        code: 'NATIVE_ERROR',
        message: 'Native error occurred',
        nativeStackAndroid: ['android stack line 1', 'android stack line 2'],
        userInfo: { platform: 'android' },
      };

      const error = JustTrackError.fromNativeError(nativeError);

      expect(error).toBeInstanceOf(JustTrackError);
      expect(error.code).toBe('NATIVE_ERROR');
      expect(error.message).toBe('Native error occurred');
      expect(error.nativeStack).toEqual(['android stack line 1', 'android stack line 2']);
      expect(error.userInfo).toEqual({ platform: 'android' });
    });

    it('should create JustTrackError from iOS native error', () => {
      const nativeError = {
        code: 'IOS_ERROR',
        message: 'iOS native error',
        nativeStackIOS: ['ios stack line 1', 'ios stack line 2'],
        userInfo: { platform: 'ios' },
      };

      const error = JustTrackError.fromNativeError(nativeError);

      expect(error).toBeInstanceOf(JustTrackError);
      expect(error.code).toBe('IOS_ERROR');
      expect(error.message).toBe('iOS native error');
      expect(error.nativeStack).toEqual(['ios stack line 1', 'ios stack line 2']);
      expect(error.userInfo).toEqual({ platform: 'ios' });
    });

    it('should handle native error without stack', () => {
      const nativeError = {
        code: 'NO_STACK',
        message: 'Error without stack',
      };

      const error = JustTrackError.fromNativeError(nativeError);

      expect(error.code).toBe('NO_STACK');
      expect(error.message).toBe('Error without stack');
      expect(error.nativeStack).toEqual([]);
      expect(error.userInfo).toBeUndefined();
    });

    it('should handle native error without code', () => {
      const nativeError = {
        message: 'Error without code',
        nativeStackAndroid: [],
      };

      const error = JustTrackError.fromNativeError(nativeError);

      expect(error.code).toBeUndefined();
      expect(error.message).toBe('Error without code');
    });
  });
});
