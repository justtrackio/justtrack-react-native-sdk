package com.justtrackadapterapplovin

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.Promise
import com.facebook.react.module.annotations.ReactModule

import io.justtrack.integrations.applovin.AppLovinMaxIntegrationAdapter

import io.justtrack.JustTrackSdk
import io.justtrack.JustTrack

@ReactModule(name = JusttrackAdapterApplovinModule.NAME)
class JusttrackAdapterApplovinModule(reactContext: ReactApplicationContext) :
  NativeJusttrackAdapterApplovinSpec(reactContext) {

  override fun getName(): String {
    return NAME
  }

  override fun registerAdapter(customUserId: String?, promise: Promise) {
    val adapter = AppLovinMaxIntegrationAdapter(customUserId)
    val sdk = JustTrack.getInstance()
    if (sdk != null) {
      sdk.integrateWith(adapter)
      promise.resolve(true)
    } else {
      promise.resolve(false)
    }
  }

  companion object {
    const val NAME = "JusttrackAdapterApplovin"
  }
}
