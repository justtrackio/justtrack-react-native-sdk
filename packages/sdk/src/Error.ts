/**
 * A single element of a native stack trace.
 */
interface NativeStackTraceElement {
  class: string;
  file: string;
  lineNumber: number;
  methodName: string;
}

/**
 * Error type thrown or returned by the justtrack React Native SDK.
 *
 * A wrapper for native error coming from Android or iOS.
 */
export class JustTrackError extends Error {
  /**
   * SDK-specific error code provided by the native layer.
   */
  public readonly code?: string;
  /**
   * Native stack trace lines.
   */
  public readonly nativeStack: string[];
  /**
   * Optional, free-form diagnostic payload forwarded from native.
   */
  public readonly userInfo?: object;

  /**
   * Creates a JustTrackError instance.
   * @param code
   * @param message
   * @param nativeStack
   * @param userInfo
   */
  public constructor(
    code: string | undefined,
    message: string,
    nativeStack: (string | NativeStackTraceElement)[],
    userInfo: object | undefined,
  ) {
    super(message);
    this.code = code;
    this.nativeStack = nativeStack.map((element): string => {
      if (typeof element === 'string') {
        return element;
      }

      return `${element.class}.${element.methodName} (${element.file}:${element.lineNumber})`;
    });
    this.userInfo = userInfo;
  }

  /**
   * Formats the error to string.
   *
   * @returns A string including the message and stack lines.
   */
  public toString(): string {
    return [super.toString(), ...this.nativeStack].join('\n  at ');
  }

  /**
   * Creates a {@link JustTrackError} instance from a native error object.
   *
   * @param error - The native error object containing `code`, `message`,
   * `nativeStackAndroid`/`nativeStackIOS`, and optional `userInfo`.
   * @returns A {@link JustTrackError} instance.
   */
  public static fromNativeError(error: any): JustTrackError {
    return new JustTrackError(
      error.code,
      error.message,
      error.nativeStackAndroid || error.nativeStackIOS || [],
      error.userInfo,
    );
  }
}
