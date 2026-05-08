package com.justtrackadapterfirebase

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.Promise
import com.facebook.react.module.annotations.ReactModule

import io.justtrack.integrations.firebase.FirebaseIntegrationAdapter

import io.justtrack.JustTrackSdk
import io.justtrack.JustTrack

@ReactModule(name = JusttrackAdapterFirebaseModule.NAME)
class JusttrackAdapterFirebaseModule(reactContext: ReactApplicationContext) :
  NativeJusttrackAdapterFirebaseSpec(reactContext) {

  override fun getName(): String {
    return NAME
  }

  override fun registerAdapter(promise: Promise) {
    val adapter = FirebaseIntegrationAdapter()
    val sdk = JustTrack.getInstance()
    if (sdk != null) {
      sdk.integrateWith(adapter)
      promise.resolve(true)
    } else {
      promise.resolve(false)
    }
  }

  companion object {
    const val NAME = "JusttrackAdapterFirebase"
  }
}
