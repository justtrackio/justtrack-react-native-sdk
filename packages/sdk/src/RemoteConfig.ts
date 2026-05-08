import JustTrackSdkInternalBridge from './native';
import { JustTrackError } from './Error';

/**
 * Represents an experiment assignment from the remote config.
 */
export interface ExperimentAssignment {
  /** The unique identifier of the experiment (UUID format). */
  experimentId: string;
  /** The config key associated with this assignment. */
  configKey: string;
  /** The raw config value for this assignment. */
  configValue: string;
  /** Whether this assignment is pending activation. */
  isPending: boolean;
}

/**
 * Configuration settings for remote config.
 */
export interface RemoteConfigSettings {
  /**
   * The minimum interval between fetches in seconds.
   * If fetch is called before this interval has elapsed, cached values will be returned.
   * Default is 86400 (24 hours).
   */
  minFetchIntervalInSeconds: number;
}

/**
 * The default minimum interval between fetches in seconds (24 hours).
 */
export const DEFAULT_MIN_FETCH_INTERVAL = 86400;

/**
 * Remote config functionality for retrieving and activating experiment assignments.
 * Access this via `JustTrackSdk.remoteConfig`.
 */
export class RemoteConfig {
  private handleError(methodName: string, nativeError: unknown): never {
    const error = JustTrackError.fromNativeError(nativeError);
    console.error(`JustTrackSdk.remoteConfig.${methodName} failed: ${error}`);
    throw error;
  }

  /**
   * Fetches remote config assignments from the server if the minimum fetch interval has elapsed.
   * Otherwise uses the cached assignments.
   *
   * @throws JustTrackError if the fetch fails and no cached assignments are available.
   */
  async fetch(): Promise<void> {
    try {
      await JustTrackSdkInternalBridge.remoteConfigFetch();
    } catch (nativeError) {
      this.handleError('fetch', nativeError);
    }
  }

  /**
   * Activates experiment assignments by confirming enrollment with the server.
   * After successful activation, the `isPending` property of each assignment is set to `false`.
   *
   * @param experimentIds - The experiment IDs to activate.
   * @throws JustTrackError if the activation fails.
   */
  async activate(experimentIds: string[]): Promise<void> {
    try {
      await JustTrackSdkInternalBridge.remoteConfigActivate(experimentIds);
    } catch (nativeError) {
      this.handleError('activate', nativeError);
    }
  }

  /**
   * A convenience method that fetches and then activates all pending experiments in one call.
   *
   * @throws JustTrackError if either fetch or activate fails.
   */
  async fetchAndActivate(): Promise<void> {
    try {
      await JustTrackSdkInternalBridge.remoteConfigFetchAndActivate();
    } catch (nativeError) {
      this.handleError('fetchAndActivate', nativeError);
    }
  }

  /**
   * Applies configuration settings for remote config.
   *
   * @param settings - The configuration settings to apply.
   */
  setConfig(settings: RemoteConfigSettings): void {
    JustTrackSdkInternalBridge?.remoteConfigSetConfig(settings.minFetchIntervalInSeconds);
  }

  /**
   * Returns all current experiment assignments.
   *
   * @returns An array of all experiment assignments, or an empty array if none exist.
   */
  getAll(): ExperimentAssignment[] {
    const assignments = JustTrackSdkInternalBridge?.remoteConfigGetAll();
    return (assignments as ExperimentAssignment[]) ?? [];
  }

  /**
   * Returns the assignment for the given config key, or null if not found.
   *
   * @param configKey - The config key to look up.
   * @returns The assignment if found, null otherwise.
   */
  get(configKey: string): ExperimentAssignment | null {
    return (JustTrackSdkInternalBridge?.remoteConfigGetAssignment(configKey) as ExperimentAssignment) ?? null;
  }

  /**
   * Returns the string value for the given config key, or null if not found.
   *
   * @param configKey - The config key to look up.
   * @returns The string value if found, null otherwise.
   */
  getString(configKey: string): string | null {
    return JustTrackSdkInternalBridge?.remoteConfigGetString(configKey) ?? null;
  }

  /**
   * Returns the boolean value for the given config key, or null if not found or not a valid boolean.
   *
   * @param configKey - The config key to look up.
   * @returns The boolean value if found and valid, null otherwise.
   */
  getBoolean(configKey: string): boolean | null {
    return JustTrackSdkInternalBridge?.remoteConfigGetBoolean(configKey) ?? null;
  }

  /**
   * Returns the numeric value for the given config key, or null if not found or not a valid number.
   *
   * @param configKey - The config key to look up.
   * @returns The numeric value if found and valid, null otherwise.
   */
  getNumber(configKey: string): number | null {
    return JustTrackSdkInternalBridge?.remoteConfigGetNumber(configKey) ?? null;
  }
}

/**
 * The remote config instance for retrieving and activating experiment assignments.
 */
export const remoteConfig = new RemoteConfig();
