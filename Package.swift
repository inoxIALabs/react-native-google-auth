// swift-tools-version: 6.0

import PackageDescription

let package = Package(
    name: "RNGoogleSignIn",
    platforms: [.iOS(.v16)],
    products: [.library(name: "RNGoogleSignIn", targets: ["RNGoogleSignIn"])],
    dependencies: [
        // React Native resolves these paths from ios/build/generated/autolinking/libs/RNGoogleSignIn.
        .package(name: "ReactNative", path: "../../../../xcframeworks"),
        .package(name: "React-GeneratedCode", path: "../../../ios"),
        .package(url: "https://github.com/google/GoogleSignIn-iOS.git", from: "10.1.0"),
    ],
    targets: [
        .target(
            name: "RNGoogleSignInSwift",
            dependencies: [.product(name: "GoogleSignIn", package: "GoogleSignIn-iOS")],
            path: "ios/Swift"
        ),
        .target(
            name: "RNGoogleSignIn",
            dependencies: [
                "RNGoogleSignInSwift",
                .product(name: "ReactHeaders", package: "ReactNative"),
                .product(name: "ReactNativeHeaders", package: "ReactNative"),
                .product(name: "ReactNativeDependenciesHeaders", package: "ReactNative"),
                .product(name: "ReactAppHeaders", package: "React-GeneratedCode"),
            ],
            path: "ios/Native",
            publicHeadersPath: "include",
            cxxSettings: [
                .define("RCT_NEW_ARCH_ENABLED", to: "1"),
                .define("DEBUG", .when(configuration: .debug)),
                .define("NDEBUG", .when(configuration: .release)),
            ]
        ),
    ],
    swiftLanguageModes: [.v6],
    cxxLanguageStandard: .cxx20
)
