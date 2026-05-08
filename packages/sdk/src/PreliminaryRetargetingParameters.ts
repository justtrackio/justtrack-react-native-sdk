import { NativeEventEmitter, Platform } from 'react-native';
import type { EmitterSubscription } from 'react-native';
import type { AttributionData } from './GetAttribution';
import { rethrowNativeError } from './ErrorHandling';
import type { RetargetingParameters } from './RetargetingParameters';
import JustTrackSdkInternalBridge from './native';

var eventEmitter: NativeEventEmitter;

if (Platform.OS === 'android') {
  eventEmitter = new NativeEventEmitter();
} else {
  eventEmitter = new NativeEventEmitter(JustTrackSdkInternalBridge);
}

/**
 * Represents the preliminary retargeting parameters that need to be validated.
 */
export interface PreliminaryRetargetingParameters extends RetargetingParameters {
  // await validation from the justtrack backend whether these parameters are valid.
  validate(): Promise<ValidateResult>;
}

/**
 * Internal representation of preliminary retargeting parameters that need to be validated.
 */
export interface InternalPreliminaryRetargetingParameters extends RetargetingParameters {
  callbackId: number;
}

/**
 * The result of validating preliminary retargeting parameters.
 */
export interface ValidateResult {
  attribution: AttributionData;
  valid: boolean;
  parameters: RetargetingParameters | null;
}

/**
 * Internal representation of the result of validating preliminary retargeting parameters.
 */
export interface InternalValidateResult extends ValidateResult {
  callbackId: number;
}

/**
 * Internal representation of an error that occurred during validation of preliminary retargeting parameters.
 */
export interface InternalValidateError {
  callbackId: number;
  exception: string;
}

/**
 * Validate the preliminary retargeting parameters with the justtrack backend.
 */
const pendingValidations: {
  [callbackId: number]: ValidateResult | InternalValidateError;
} = {};

/**
 * Callbacks waiting for validation results.
 */
const awaitingValidations: {
  [callbackId: number]: {
    resolve(result: ValidateResult): void;
    reject(error: Error): void;
  };
} = {};

function onInternalValidateResult(validateResult: InternalValidateResult): void {
  const { callbackId, ...result } = validateResult;
  if (awaitingValidations[callbackId] !== undefined) {
    const { resolve } = awaitingValidations[callbackId];
    delete awaitingValidations[callbackId];
    resolve(result);
  } else {
    pendingValidations[callbackId] = result;
  }
}

function onInternalValidateError(validateError: InternalValidateError): void {
  const { callbackId, exception } = validateError;
  if (awaitingValidations[callbackId] !== undefined) {
    const { reject } = awaitingValidations[callbackId];
    delete awaitingValidations[callbackId];
    reject(new Error(exception));
  } else {
    pendingValidations[callbackId] = validateError;
  }
}

eventEmitter.addListener('justTrackPreliminaryRetargetingParametersValidated', onInternalValidateResult);
eventEmitter.addListener('justTrackPreliminaryRetargetingParametersValidationFailed', onInternalValidateError);

function mkExternalPreliminaryRetargetingParameters(
  preliminaryRetargetingParameters: InternalPreliminaryRetargetingParameters,
): PreliminaryRetargetingParameters {
  const { callbackId, ...retargetingParameters } = preliminaryRetargetingParameters;
  let validatedPromise: Promise<ValidateResult>;
  if (pendingValidations[callbackId] !== undefined) {
    const result = pendingValidations[callbackId];
    delete pendingValidations[callbackId];
    if ('exception' in result) {
      validatedPromise = Promise.reject(new Error(result.exception));
    } else {
      validatedPromise = Promise.resolve(result);
    }
  } else {
    validatedPromise = new Promise<ValidateResult>((resolve, reject) => {
      awaitingValidations[callbackId] = {
        resolve,
        reject,
      };
    });
  }
  return {
    ...retargetingParameters,
    validate: () => validatedPromise,
  };
}

/**
 * Retrieve the preliminary retargeting parameters your app was started with. These parameters are only available
 * on the first start of the app after a retargeting click was performed and have not yet been validated with the
 * justtrack backend.
 */
export async function getPreliminaryRetargetingParameters(): Promise<PreliminaryRetargetingParameters | null> {
  try {
    const preliminaryRetargetingParameters: InternalPreliminaryRetargetingParameters | null =
      await JustTrackSdkInternalBridge.getPreliminaryRetargetingParameters();

    if (preliminaryRetargetingParameters == null) {
      return null;
    }
    return mkExternalPreliminaryRetargetingParameters(preliminaryRetargetingParameters);
  } catch (nativeError) {
    rethrowNativeError(nativeError, 'getPreliminaryRetargetingParameters');
  }
}

/**
 * Register a listener for preliminary retargeting parameters.
 * @param listener The listener which is called once preliminary retargeting parameters are available.
 * @returns A subscription object that can be used to unregister the listener.
 */
export function registerPreliminaryRetargetingParametersListener(
  listener: (preliminaryRetargetingParameters: PreliminaryRetargetingParameters) => void,
): EmitterSubscription {
  return eventEmitter.addListener(
    'justTrackPreliminaryRetargetingParameters',
    (preliminaryRetargetingParameters: InternalPreliminaryRetargetingParameters): void => {
      listener(mkExternalPreliminaryRetargetingParameters(preliminaryRetargetingParameters));
    },
  );
}
