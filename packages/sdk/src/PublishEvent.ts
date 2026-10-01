import { Unit } from './Constants';
import { type DimensionKey } from './Constants';
import { rethrowNativeError } from './ErrorHandling';
import JustTrackSdkInternalBridge from './native';

/**
 * The value and unit of the event.
 */
export class Value {
  /**
   * The value of the event. Needs to be a finite value.
   */
  value: number;
  /**
   * The {@link Unit} of value.
   */
  unit: Unit;

  /**
   * Creates a Value instance.
   * @param value The value of the event. Needs to be a finite value.
   * @param unit The {@link Unit} of value.
   */
  constructor(value: number, unit: Unit) {
    this.value = value;
    this.unit = unit;
  }
}

/**
 * An instance represents a monetary amount together with a currency.
 */
export class Money {
  /**
   * The monetary amount. Needs to be a finite value.
   */
  value: number;
  /**
   * The currency for the amount. Needs to be an uppercase 3-letter ISO 4217 string.
   */
  currency: string;

  /**
   * Creates a Money instance.
   * @param value The monetary amount. Needs to be a finite value.
   * @param currency The currency for the amount. Needs to be an uppercase 3-letter ISO 4217 string.
   */
  constructor(value: number, currency: string) {
    this.value = value;
    this.currency = currency;
  }
}

/**
 * This class is a builder for app events you can publish to the backend. Call
 * {@link publishEvent(AppEvent)} to publish it:
 */
export class AppEvent {
  private readonly name: string;
  private value: Value | Money | null;
  private dimensions: Record<string, string> = {};

  /**
   * Creates a new event with a Value or Money but without any dimensions set.
   *
   * @param name  The name of the event.
   * @param valueOrRevenue The {@link Value} or {@link Money} of the event. Needs to be a finite value.
   */
  public constructor(name: string, valueOrRevenue?: Value | Money) {
    this.name = name;

    if (valueOrRevenue != null) {
      this.value = valueOrRevenue;
    } else {
      this.value = null;
    }
  }

  /**
   * Add a dimension with the given name and value.
   *
   * @param key A unique name to be added to dimension's map. Use the Dimension enum for type safety or provide a custom string.
   * @param value A value that associate to the given name.
   *
   * @return The modified app event for chaining.
   */
  public addDimension(key: DimensionKey | string, value: string | undefined = undefined): AppEvent {
    if (value !== undefined) {
      this.dimensions[key] = value;
    } else {
      delete this.dimensions[key];
    }

    return this;
  }

  /**
   * Remove a dimension with the given name form an event again.
   *
   * @param key The name of the dimension to be removed again. Use the Dimension enum for type safety or provide a custom string.
   *
   * @return The modified app event for chaining.
   */
  public removeDimension(key: DimensionKey | string): AppEvent {
    delete this.dimensions[key];

    return this;
  }

  /**
   * Set the {@link Value} or {@link Money} of the event to the given values.
   * There can only be either Value or Money assigns to the event.
   *
   * @param value The new {@link Value} or {@link Money} of the event.
   *
   * @return The modified app event for chaining.
   */
  public setValue(value: Value | Money | null): AppEvent {
    this.value = value;

    return this;
  }

  /**
   * Get the name of the event.
   *
   * @return The name of the event.
   */
  public getName(): string {
    return this.name;
  }

  /**
   * Get the dimension of the event.
   *
   * @return The dimension of the event.
   */
  public getDimensions(): Record<string, string> {
    return this.dimensions;
  }

  /**
   * Get the {@link Value} or {@link Money} of the event.
   *
   * @return The {@link Value} of {@link Money} of the event.
   */
  public getValue(): Value | Money | null {
    return this.value;
  }
}

/**
 * Publish a new event to track a user action.
 *
 * @param event The event that needs to be published. Should be an AppEvent or a string denoting the name of the event to publish.
 * @deprecated Since version 7.1.0. Use {@link track} instead.
 */
export async function publishEvent(event: AppEvent | string): Promise<void> {
  if (typeof event === 'string') {
    return track(event).promise;
  } else {
    return track(event).promise;
  }
}

/**
 * Result of a tracking operation.
 */
export class TrackingResult {
  /**
   * Creates a new TrackingResult.
   */
  constructor(readonly promise: Promise<void>) {}
}

/**
 * Publish an event the user caused to the backend. Events are send in batches to the backend and
 * persisted to disk until they have successfully been sent.
 *
 * @param event The event you want to publish.
 * @return A TrackingResult indicating the result of the tracking operation.
 */
export function track(event: AppEvent): TrackingResult;

/**
 * Publish an event the user caused to the backend. Events are send in batches to the backend and
 * persisted to disk until they have successfully been sent.
 *
 * @param event the name of the event to be tracked.
 * @param dimensions an additional dimensions to be associated with the event.
 * @param valueOrRevenue an optional value or revenue to be associated with the event.
 * @returns A TrackingResult indicating the result of the tracking operation.
 */
export function track(
  event: string,
  dimensions?: Record<string, string>,
  valueOrRevenue?: Value | Money,
): TrackingResult;

/**
 * Publish an event the user caused to the backend. Events are send in batches to the backend and
 * persisted to disk until they have successfully been sent.
 *
 * @param event Either an Event object or the name of the event to be tracked.
 * @param dimensions an additional dimensions to be associated with the event.
 * @param valueOrRevenue an optional value or revenue to be associated with the event.
 * @returns A TrackingResult indicating the result of the tracking operation.
 */
export function track(
  event: AppEvent | string,
  dimensions?: Record<string, string>,
  valueOrRevenue?: Value | Money,
): TrackingResult {
  try {
    let name: string;
    let dims: Record<string, string>;
    let value: Value | Money | null;

    if (typeof event === 'string') {
      name = event;
      dims = dimensions ?? {};
      value = valueOrRevenue ?? null;
    } else {
      name = event.getName();
      dims = event.getDimensions();
      value = event.getValue();
    }

    let amount = 0;
    let unit: string | null = null;
    let currency: string | null = null;

    // Classify by which field is present rather than with `instanceof`, so a value that is not an
    // instance created by this copy of the package - a plain object, a value restored from JSON, or
    // an instance from a second copy of this package in the bundle - is still recognised instead of
    // being silently published without its value.
    if (value != null) {
      amount = value.value;

      if ('currency' in value) {
        currency = value.currency;
      } else {
        unit = value.unit ?? null;
      }
    }

    const result = JustTrackSdkInternalBridge.publishEvent(name, dims, amount, unit, currency);
    return new TrackingResult(result);
  } catch (nativeError) {
    rethrowNativeError(nativeError, 'publishEvent');
  }
}
