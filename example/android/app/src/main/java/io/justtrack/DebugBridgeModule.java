package io.justtrack;

import android.os.SystemClock;
import android.util.Log;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.UiThreadUtil;

public class DebugBridgeModule extends ReactContextBaseJavaModule {
  private static final String TAG = "DebugBridge";

  public DebugBridgeModule(@NonNull ReactApplicationContext reactContext) {
    super(reactContext);
  }

  @NonNull
  @Override
  public String getName() {
    return "DebugBridge";
  }

  @ReactMethod
  public void triggerAnr() {
    UiThreadUtil.runOnUiThread(() -> {
      long endTime = SystemClock.uptimeMillis() + 30000;
      while (SystemClock.uptimeMillis() < endTime) {
        // Busy spin on the UI thread to intentionally trigger an ANR.
      }
    });
  }
}
