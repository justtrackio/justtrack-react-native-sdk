import Foundation
import React
import JustTrackSDK
import JustTrackSDKIronSourceAdapter

@objc(JusttrackAdapterIronsourceBase)
class JusttrackAdapterIronsourceBase: NSObject {}

@objc(JusttrackAdapterIronsource)
class JusttrackAdapterIronsource: JusttrackAdapterIronsourceBase {

  @objc(registerAdapter:resolve:reject:)
  func registerAdapter(_ customUserId: String?, resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    guard let sdk = JustTrack.getInstance() else {
      print("JustTrackSDK: [JusttrackAdapterIronsource] Warning: SDK not initialized yet")
      resolve(false)
      return
    }

    let adapter = JusttrackIronSourceAdapter()
    sdk.integrate(with: adapter).observe { result in
      switch result {
      case .success:
        resolve(true)
      case .failure(let error):
        reject("INTEGRATION_FAILED", "JustTrackSDK: Failed to integrate IronSource: \(error.localizedDescription)", error)
      }
    }
  }

}
