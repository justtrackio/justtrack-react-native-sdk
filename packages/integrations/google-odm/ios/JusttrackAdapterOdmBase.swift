import Foundation
import React
import JustTrackSDK
import JustTrackSDKGoogleOdmAdapter

@objc(JusttrackAdapterGoogleOdmBase)
class JusttrackAdapterGoogleOdmBase: NSObject {}

@objc(JusttrackAdapterGoogleOdm)
class JusttrackAdapterGoogleOdm: JusttrackAdapterGoogleOdmBase {

  @objc(registerAdapter:reject:)
  func registerAdapter(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    guard let sdk = JustTrack.getInstance() else {
      print("JustTrackSDK: [JusttrackAdapterGoogleOdm] Warning: SDK not initialized yet")
      resolve(false)
      return
    }

    let adapter = JusttrackGoogleOdmAdapter()
    sdk.integrate(with: adapter).observe { result in
      switch result {
      case .success:
        resolve(true)
      case .failure(let error):
        reject("INTEGRATION_FAILED", "JustTrackSDK: Failed to integrate GoogleOdm: \(error.localizedDescription)", error)
      }
    }
  }

}
