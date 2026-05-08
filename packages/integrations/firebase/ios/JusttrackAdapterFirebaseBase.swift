import Foundation
import React
import JustTrackSDK
import JustTrackSDKFirebaseAdapter

@objc(JusttrackAdapterFirebaseBase)
class JusttrackAdapterFirebaseBase: NSObject {}

@objc(JusttrackAdapterFirebase)
class JusttrackAdapterFirebase: JusttrackAdapterFirebaseBase {

  @objc(registerAdapter:reject:)
  func registerAdapter(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    guard let sdk = JustTrack.getInstance() else {
      print("JustTrackSDK: [JusttrackAdapterFirebase] Warning: SDK not initialized yet")
      resolve(false)
      return
    }

    let adapter = JusttrackFirebaseAdapter()
    sdk.integrate(with: adapter).observe { result in
      switch result {
      case .success:
        resolve(true)
      case .failure(let error):
        reject("INTEGRATION_FAILED", "JustTrackSDK: Failed to integrate Firebase: \(error.localizedDescription)", error)
      }
    }
  }

}
