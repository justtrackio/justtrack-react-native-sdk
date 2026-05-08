import Foundation
import React
import JustTrackSDK
import JustTrackSDKAppLovinAdapter

@objc(JusttrackAdapterApplovinBase)
class JusttrackAdapterApplovinBase: NSObject {}

@objc(JusttrackAdapterApplovin) // JS module name
class JusttrackAdapterApplovin: JusttrackAdapterApplovinBase {

  @objc(registerAdapter:resolve:reject:)
  func registerAdapter(_ customUserId: String?, resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    guard let sdk = JustTrack.getInstance() else {
      print("JustTrackSDK: [JusttrackAdapterApplovin] Warning: SDK not initialized yet")
      resolve(false)
      return
    }

    let adapter = JusttrackAppLovinAdapter(customUserId: customUserId)
    sdk.integrate(with: adapter).observe { result in
      switch result {
      case .success:
        resolve(true)
      case .failure(let error):
        reject("INTEGRATION_FAILED", "JustTrackSDK: Failed to integrate AppLovin: \(error.localizedDescription)", error)
      }
    }
  }

}
