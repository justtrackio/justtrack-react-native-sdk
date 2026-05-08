package io.justtrack.adapter.google.odm

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.Promise
import com.facebook.react.module.annotations.ReactModule

@ReactModule(name = JusttrackAdapterGoogleOdmModule.NAME)
class JusttrackAdapterGoogleOdmModule(reactContext: ReactApplicationContext) :
  NativeJusttrackAdapterGoogleOdmSpec(reactContext) {

  override fun getName(): String {
    return NAME
  }

  override fun registerAdapter(promise: Promise) {
    promise.resolve(true)
  }

  companion object {
    const val NAME = "JusttrackAdapterGoogleOdm"
  }
}
