package com.justtrackadapterironsource

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.Promise
import com.facebook.react.module.annotations.ReactModule

import io.justtrack.integrations.ironsource.IronSourceIntegrationAdapter

import io.justtrack.JustTrackSdk
import io.justtrack.JustTrack

@ReactModule(name = JusttrackAdapterIronsourceModule.NAME)
class JusttrackAdapterIronsourceModule(reactContext: ReactApplicationContext) :
  NativeJusttrackAdapterIronsourceSpec(reactContext) {

  override fun getName(): String {
    return NAME
  }

  override fun registerAdapter(customUserId: String?, promise: Promise) {
    val adapter = IronSourceIntegrationAdapter(customUserId)
    val sdk = JustTrack.getInstance()
    if (sdk != null) {
      sdk.integrateWith(adapter)
      promise.resolve(true)
    } else {
      promise.resolve(false)
    }
  }

  companion object {
    const val NAME = "JusttrackAdapterIronsource"
  }
}
