require "json"

package = JSON.parse(File.read(File.join(__dir__, "package.json")))

Pod::Spec.new do |s|
  s.name         = "RNGoogleSignIn"
  s.version      = package["version"]
  s.summary      = package["description"]
  s.homepage     = package["homepage"]
  s.license      = package["license"]
  s.authors      = package["author"]

  s.platforms    = { :ios => "16.0" }
  s.source       = { :git => package["repository"]["url"].delete_prefix("git+"), :tag => "v#{s.version}" }

  s.source_files = "ios/**/*.{h,m,mm,swift}"
  s.public_header_files = "ios/Native/include/RNGoogleSignIn/*.h"
  s.private_header_files = "ios/Native/*.h"
  s.swift_version = "6.0"

  spm_dependency(s,
    url: "https://github.com/google/GoogleSignIn-iOS.git",
    requirement: { kind: "upToNextMajorVersion", minimumVersion: "10.1.0" },
    products: ["GoogleSignIn"]
  )

  install_modules_dependencies(s)
end
