require "json"

package = JSON.parse(File.read(File.join(__dir__, "package.json")))

Pod::Spec.new do |s|
    s.name            = 'JustTrackReactNativeSDK'
    s.version         = package["version"]
    s.summary         = package["description"]
    s.description     = package["description"]
    s.homepage        = package["homepage"]
    s.license         = package["license"]
    s.platforms       = { :ios => "12.0" }
    s.author          = package["author"]
    s.source           = { :http => 'https://sdk.justtrack.io/pods/JustTrackReactNativeSDK/JustTrackReactNativeSDK-' + s.version.to_s + '.zip', :flatten => false }
    s.source_files     = "ios/**/*.{h,m,mm,swift}"
    s.static_framework = true

    install_modules_dependencies(s)
    if ENV['RCT_NEW_ARCH_ENABLED'] == "1"
      # remove these dependencies again (by only allowing them for an empty set of configurations)
      # because they don't play nice with module maps and swift and we don't need them
      s.dependency "React-Fabric", :configurations => []
      s.dependency "React-graphics", :configurations => []
      s.dependency "React-utils", :configurations => []
      s.dependency "React-debug", :configurations => []
    end
    s.dependency 'JustTrackSDK', '7.1.0'
end
