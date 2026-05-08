package io.justtrack.reactnative;

import androidx.annotation.Nullable;

import com.facebook.react.TurboReactPackage;
import com.facebook.react.bridge.NativeModule;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.module.model.ReactModuleInfo;
import com.facebook.react.module.model.ReactModuleInfoProvider;

import java.util.Collections;

public class JustTrackSdkPackage extends TurboReactPackage {
  @Nullable
  @Override
  public NativeModule getModule(String name, ReactApplicationContext reactContext) {
        return JustTrackSdkInternalBridgeModule.NAME.equals(name)
        ? new JustTrackSdkInternalBridgeModule(reactContext)
        : null;
  }

  @Override
  public ReactModuleInfoProvider getReactModuleInfoProvider() {
    return () -> Collections.singletonMap(
      JustTrackSdkInternalBridgeModule.NAME,
      new ReactModuleInfo(
        JustTrackSdkInternalBridgeModule.NAME,
        JustTrackSdkInternalBridgeModule.NAME,
        false, // canOverrideExistingModule
        false, // needsEagerInit
        true, // hasConstants
        false, // isCxxModule
        true // isTurboModule
      ));
  }
}
