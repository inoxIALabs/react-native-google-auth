# Native installation

Use React Native 0.88 or later with the New Architecture. From your app's root directory, install the package from npm.

```sh
npm install @inoxialabs/react-native-google-sign-in
```

Run `npx react-native config` and check that `@inoxialabs/react-native-google-sign-in` appears under `dependencies` with entries for Android and iOS. The JavaScript export is `GoogleSignIn` and the native module is `RNGoogleSignIn`.

Remove competing wrappers that register Google sign-in modules or link GoogleSignIn. The [example](../example/README.md) resolves the library directly from this repository.

## Android

Use JDK 17 and the application's Kotlin plugin. The library declares AndroidX Credentials 1.6.0, its Play Services adapter and Google ID 1.2.1.

Register the application ID and signing certificate SHA-1 for every variant in the same Google project as the **web** client supplied at runtime. Interactive testing requires a Google-enabled device.

**Kotlin metadata error on React Native 0.88**

Run `./gradlew buildEnvironment` from `android/`. If Gradle resolves Kotlin 2.2.0, it cannot read the metadata in Google ID 1.2.1. In the standard `android/build.gradle`, set `kotlinVersion = "2.3.21"` in `buildscript.ext` and use it in the existing `buildscript.dependencies` entry.

```groovy
classpath("org.jetbrains.kotlin:kotlin-gradle-plugin:$kotlinVersion")
```

## iOS

Target iOS 16 or later and use Swift 6. Choose the integration that matches the React Native host. In either case, the library declares GoogleSignIn-iOS starting at 10.1.0 within the 10.x series. Let the app lock the resolved packages.

### SwiftPM

If your app already uses React Native's SwiftPM integration, run the following command from the app root after installing the dependency.

```sh
npx react-native spm update
```

SwiftPM is [opt-in on React Native 0.88](https://reactnative.dev/blog/2026/10/19/react-native-0.88). If `npx react-native config` reports `project.ios` as `null` with [Community CLI](https://github.com/react-native-community/cli#compatibility) 20.2.0, check for `ios/Podfile`. In a SwiftPM-only app where it is missing, create an empty file with `touch ios/Podfile` and rerun `npx react-native spm update`. This CLI version uses the file to locate the project. No `pod install` is needed.

Open the app's `.xcodeproj`. React Native autolinks the library through `swiftpmConfig` and provides the generated headers and framework packages used by `Package.swift`. Adding the repository directly through Xcode would bypass this setup.

### CocoaPods with SwiftPM

Enable dynamic frameworks in the host Podfile and run the application's Pod installation command, typically `bundle exec pod install` from `ios`. Open the app's `.xcworkspace`. CocoaPods builds the TurboModule and the podspec registers GoogleSignIn using React Native's `spm_dependency`. Avoid adding a separate GoogleSignIn pod or package reference.

### OAuth and callbacks

Register the bundle ID using [Google's iOS setup guide](https://developers.google.com/identity/sign-in/ios/start-integrating). Supply `GIDClientID` in the app's Info.plist or bundle a GoogleService-Info.plist with matching `CLIENT_ID` and `BUNDLE_ID`. Register the reversed iOS client ID in `CFBundleURLTypes`. Pass the separate **web** client ID to `signIn`.

Import `RNGoogleSignIn` in Swift. Objective-C and bridging header consumers can import `<RNGoogleSignIn/RNGoogleSignInURL.h>`. On the main thread, pass incoming URLs to `RNGoogleSignInHandleURL(url)` at scene creation and in `scene(_:openURLContexts:)`. A true result identifies a Google callback. Forward unrelated links and activities to React Native. See the [example SceneDelegate](../example/ios/GoogleSignInExample/AppDelegate.swift).
