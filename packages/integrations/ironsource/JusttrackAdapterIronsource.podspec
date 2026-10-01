require "json"

package = JSON.parse(File.read(File.join(__dir__, "package.json")))

Pod::Spec.new do |s|
  s.name         = "JusttrackAdapterIronsource"
  s.version      = package["version"]
  s.summary      = package["description"]
  s.homepage     = package["homepage"]
  s.license      = package["license"]
  s.authors      = package["author"]

  s.platforms    = { :ios => min_ios_version_supported }
  s.source       = { :git => "https://justtrack.io.git", :tag => "#{s.version}" }

  s.source_files = 'ios/**/*.{h,m,mm,swift,cpp}'
  s.requires_arc = true
  s.private_header_files = "ios/**/*.h"

  s.dependency 'JustTrackSDK'
  s.dependency 'JustTrackSDKIronSourceAdapter', '1.0.0'
  s.dependency 'React-Core'

  if ENV['RCT_NEW_ARCH_ENABLED'] == '1'
    install_modules_dependencies(s)
  end
end
