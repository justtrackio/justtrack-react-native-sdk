import { AppEvent, Value } from './PublishEvent';

/**
 * The unit of measurement for a Value.
 */
export enum Unit {
  /**
   * We want to count how many times something happened in total.
   */
  Count = 'count',
  /**
   * We want to measure how long something takes with millisecond precision.
   */
  Milliseconds = 'milliseconds',
  /**
   * We want to measure how long something takes with second precision.
   */
  Seconds = 'seconds',
}

/**
 * Checks if a value is a valid Unit.
 * @param value The value to check.
 * @returns True if the value is a valid Unit, false otherwise.
 */
export function isUnit(value: unknown): value is Unit {
  return value === Unit.Count || value === Unit.Milliseconds || value === Unit.Seconds;
}

/**
 * A time-based unit grouping the milliseconds,seconds units.
 */
export enum TimeUnitGroup {
  Milliseconds = Unit.Milliseconds,
  Seconds = Unit.Seconds,
}

/**
 * Enum-like object containing all valid dimension keys.
 */
export const Dimension = {
  JT_ACTION: 'jt_action',
  JT_AD_BUNDLE_ID: 'jt_ad_bundle_id',
  JT_AD_INSTANCE_NAME: 'jt_ad_instance_name',
  JT_AD_NETWORK: 'jt_ad_network',
  JT_AD_PLACEMENT: 'jt_ad_placement',
  JT_AD_SDK: 'jt_ad_sdk',
  JT_AD_SEGMENT: 'jt_ad_segment',
  JT_AD_TEST_GROUP: 'jt_ad_test_group',
  JT_AD_UNIT: 'jt_ad_unit',
  JT_CATEGORY: 'jt_category',
  JT_CONTEXT: 'jt_context',
  JT_DETAIL: 'jt_detail',
  JT_ITEM_ID: 'jt_item_id',
  JT_ITEM_NAME: 'jt_item_name',
  JT_ITEM_TYPE: 'jt_item_type',
  JT_LOCATION: 'jt_location',
  JT_METHOD: 'jt_method',
  JT_PRODUCT_ID: 'jt_product_id',
  JT_PRODUCT_TYPE: 'jt_product_type',
  JT_PROGRESSION_1: 'jt_progression_1',
  JT_PROGRESSION_2: 'jt_progression_2',
  JT_PROGRESSION_3: 'jt_progression_3',
  JT_STATE: 'jt_state',
  JT_TOKEN: 'jt_token',
  JT_TRIGGER: 'jt_trigger',
  JT_URL: 'jt_url',
} as const;

/**
 * Type representing all predefined dimension keys.
 */
export type DimensionKey = (typeof Dimension)[keyof typeof Dimension];

/**
 * You can use this event to track all details related to the progression of the user in the game.
 */
export class JtProgressionEvent extends AppEvent {
  public static readonly defaultSuperValue = 1;

  /**
   * Creates a JtProgressionEvent instance.
   * @param jt_action Defines the progression action. Should be one of 'start', 'complete', or 'fail'.
   * @param jt_progression_1 Defines what kind of progression you’re tracking.
   * @param jt_progression_2 Defines the step of the progression.
   * @param jt_progression_3 Defines some detail about the progression step.
   * @param duration The duration of the event.
   * @param unit The unit of the duration.
   */
  public constructor(
    jt_action: string,
    jt_progression_1?: string,
    jt_progression_2?: string,
    jt_progression_3?: string,
    duration?: number,
    unit?: TimeUnitGroup,
  );

  /**
   * Creates a JtProgressionEvent instance.
   * @param jt_action Defines the progression action. Should be one of 'start', 'complete', or 'fail'.
   * @param jt_progression_1 Defines what kind of progression you’re tracking.
   * @param jt_progression_2 Defines the step of the progression.
   * @param jt_progression_3 Defines some detail about the progression step.
   * @param duration The duration of the event.
   * @param unit The unit of the duration.
   */
  public constructor(
    jt_action: JtProgressionAction,
    jt_progression_1?: string,
    jt_progression_2?: string,
    jt_progression_3?: string,
    duration?: number,
    unit?: TimeUnitGroup,
  );

  /**
   * Creates a JtProgressionEvent instance.
   * @param jt_action Defines the progression action. Should be one of 'start', 'complete', or 'fail'.
   * @param jt_progression_1 Defines what kind of progression you’re tracking.
   * @param jt_progression_2 Defines the step of the progression.
   * @param jt_progression_3 Defines some detail about the progression step.
   * @param duration The duration of the event.
   * @param unit The unit of the duration.
   */
  public constructor(
    jt_action: string,
    jt_progression_1?: string,
    jt_progression_2?: string,
    jt_progression_3?: string,
    duration?: number,
    unit?: TimeUnitGroup,
  ) {
    if (duration && unit) {
      super('jt_progression', new Value(duration, unit as unknown as Unit));
    } else {
      super('jt_progression', undefined);
    }

    super.addDimension(Dimension.JT_ACTION, jt_action);

    if (jt_progression_1) {
      super.addDimension(Dimension.JT_PROGRESSION_1, jt_progression_1);
    }
    if (jt_progression_2) {
      super.addDimension(Dimension.JT_PROGRESSION_2, jt_progression_2);
    }
    if (jt_progression_3) {
      super.addDimension(Dimension.JT_PROGRESSION_3, jt_progression_3);
    }
  }
}

/**
 * Actions representing progression states.
 */
export type JtProgressionAction = 'start' | 'complete' | 'fail';

/**
 * You can use this event to capture details of items removed from the user's inventory. It could be either weapons or in-app currency.
 */
export class JtResourceEvent extends AppEvent {
  /**
   * Creates a JtResourceEvent instance.
   * @param jt_action Indicates if the user’s account or inventory was added or removed by something.
   * @param jt_item_type Use this dimension to categorize the item modified in the user's inventory.
   * @param jt_item_name Name of the item can be provided in this dimension.
   * @param jt_item_id ID of the item may be stored in this dimension.
   * @param count The count of the event.
   */
  public constructor(
    jt_action: string,
    jt_item_type: string | undefined = undefined,
    jt_item_name: string | undefined = undefined,
    jt_item_id: string | undefined = undefined,
    count: number | null = null,
  ) {
    if (count !== null) {
      super('jt_resource', new Value(count, Unit.Count));
    } else {
      super('jt_resource', undefined);
    }

    super.addDimension(Dimension.JT_ACTION, jt_action);

    super.addDimension(Dimension.JT_ITEM_TYPE, jt_item_type);

    super.addDimension(Dimension.JT_ITEM_NAME, jt_item_name);

    super.addDimension(Dimension.JT_ITEM_ID, jt_item_id);
  }
}

/**
 * Event that tracks and reports in-app purchase related details e.g. user selected some item from store, confirmed purchase, added to cart etc. In case of a successful purchase or subscription justtrack automatically tracks and reports the event so there is no need to generate that event.
 */
export class JtPurchaseEvent extends AppEvent {
  /**
   * Creates a JtPurchaseEvent instance.
   * @param jt_action Type of action. Should be one of 'click' or 'view'.
   * @param jt_product_id Specifies the ID of the purchase or subscription.
   * @param jt_token Specifies the token for the subscription purchase for validation on the backend.
   * @param jt_product_type Specify product type.
   * @param count The count of the event.
   */
  public constructor(
    jt_action: JtPurchaseAction,
    jt_product_id: string,
    jt_token: string | undefined,
    jt_product_type: string,
    count?: number | null,
  );

  /**
   * Creates a JtPurchaseEvent instance.
   * @param jt_action Type of action.
   * @param jt_product_id Specifies the ID of the purchase or subscription.
   * @param jt_token Specifies the token for the subscription purchase for validation on the backend.
   * @param jt_product_type Specify product type.
   * @param count The count of the event.
   */
  public constructor(
    jt_action: string,
    jt_product_id: string,
    jt_token: string | undefined,
    jt_product_type: string,
    count?: number | null,
  );

  /**
   * Creates a JtPurchaseEvent instance.
   * @param jt_action Type of action.
   * @param jt_product_id Specifies the ID of the purchase or subscription.
   * @param jt_token Specifies the token for the subscription purchase for validation on the backend.
   * @param jt_product_type Specify product type.
   * @param count The count of the event.
   */
  public constructor(
    jt_action: string,
    jt_product_id: string,
    jt_token: string | undefined = undefined,
    jt_product_type: string,
    count: number | null = null,
  ) {
    if (count !== null) {
      super('jt_purchase', new Value(count, Unit.Count));
    } else {
      super('jt_purchase', undefined);
    }

    super.addDimension(Dimension.JT_ACTION, jt_action);

    super.addDimension(Dimension.JT_PRODUCT_ID, jt_product_id);

    super.addDimension(Dimension.JT_TOKEN, jt_token);

    super.addDimension(Dimension.JT_PRODUCT_TYPE, jt_product_type);
  }
}

/**
 * Actions representing purchase event types.
 */
export type JtPurchaseAction = 'click' | 'view';

/**
 * You can use this event to capture details of an ad like load, click, show etc. Ad impressions are automatically tracked by justtrack SDK for integrated networks. For networks not integrated you can use forwardAdImpression().
 */
export class JtAdEvent extends AppEvent {
  /**
   * Creates a JtAdEvent instance.
   * @param jt_action Describes the action of the ad.
   * @param jt_ad_bundle_id The bundle id of the ad.
   * @param jt_ad_instance_name The instance name of the ad
   * @param jt_ad_network The ad network which served the advertisement.
   * @param jt_ad_placement Information related to the placement of the advertisement
   * @param jt_ad_sdk The SDK which served the advertisement.
   * @param jt_ad_segment The segment of the ad.
   * @param jt_ad_unit Type of advertisement.
   * @param jt_ad_test_group The ad test group information.
   * @param duration The duration of the event
   * @param unit The unit of the duration
   */
  public constructor(
    jt_action: string,
    jt_ad_bundle_id: string | undefined = undefined,
    jt_ad_instance_name: string | undefined = undefined,
    jt_ad_network: string | undefined = undefined,
    jt_ad_placement: string | undefined = undefined,
    jt_ad_sdk: string | undefined = undefined,
    jt_ad_segment: string | undefined = undefined,
    jt_ad_unit: string | undefined = undefined,
    jt_ad_test_group: string | undefined = undefined,
    duration: number | null = null,
    unit: TimeUnitGroup | null = null,
  ) {
    if (duration !== null && unit !== null) {
      super('jt_ad', new Value(duration, unit as unknown as Unit));
    } else {
      super('jt_ad', undefined);
    }

    super.addDimension(Dimension.JT_ACTION, jt_action);

    super.addDimension(Dimension.JT_AD_BUNDLE_ID, jt_ad_bundle_id);

    super.addDimension(Dimension.JT_AD_INSTANCE_NAME, jt_ad_instance_name);

    super.addDimension(Dimension.JT_AD_NETWORK, jt_ad_network);

    super.addDimension(Dimension.JT_AD_PLACEMENT, jt_ad_placement);

    super.addDimension(Dimension.JT_AD_SDK, jt_ad_sdk);

    super.addDimension(Dimension.JT_AD_SEGMENT, jt_ad_segment);

    super.addDimension(Dimension.JT_AD_UNIT, jt_ad_unit);

    super.addDimension(Dimension.JT_AD_TEST_GROUP, jt_ad_test_group);
  }
}

/**
 * To capture all details related to user login events.
 */
export class JtLoginEvent extends AppEvent {
  /**
   * Creates a JtLoginEvent instance.
   * @param jt_action Information about any action related to login.
   * @param jt_method Could be used to record login method.
   */
  public constructor(jt_action: string, jt_method: string | undefined = undefined) {
    super('jt_login');

    super.addDimension(Dimension.JT_ACTION, jt_action);

    super.addDimension(Dimension.JT_METHOD, jt_method);
  }
}
