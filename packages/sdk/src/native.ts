import justtrackSdkInternalBridge from './NativeJustTrackSdkInternalBridge';
import { NativeModules } from 'react-native';
import type { NativeModule } from 'react-native';

function missingBridge(): never {
  throw new Error('Failed to load native module JustTrackSdkInternalBridge');
}

const JustTrackSdkInternalBridge: Exclude<typeof justtrackSdkInternalBridge, null> & NativeModule =
  justtrackSdkInternalBridge || NativeModules.JustTrackSdkInternalBridge || missingBridge();

/**
 * The internal bridge to the native justtrack SDK.
 */
export default JustTrackSdkInternalBridge;
