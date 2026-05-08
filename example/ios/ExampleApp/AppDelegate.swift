import UIKit
import React
import React_RCTAppDelegate

@UIApplicationMain
class AppDelegate: RCTAppDelegate {

  override init() {
    super.init()
    self.moduleName = "JustTrackSdkExample"
    self.initialProps = nil
  }

override func bundleURL() -> URL? {
#if DEBUG
  return RCTBundleURLProvider.sharedSettings()
    .jsBundleURL(forBundleRoot: "index", fallbackExtension: nil)
#else
  return Bundle.main.url(forResource: "main", withExtension: "jsbundle")
#endif
}

@objc override func sourceURL(for bridge: RCTBridge!) -> URL! {
#if DEBUG
  return RCTBundleURLProvider.sharedSettings()
    .jsBundleURL(forBundleRoot: "index", fallbackExtension: nil)
#else
  return Bundle.main.url(forResource: "main", withExtension: "jsbundle")
#endif
}
}