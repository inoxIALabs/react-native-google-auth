# GoogleSignInExample

This React Native 0.89 app loads the library from the repository root. The iOS example uses SwiftPM, Hermes and the new architecture. You can run it without CocoaPods, Firebase or a Google account.

## Run from a clean checkout

Use Node from `.nvmrc` and the repository's Yarn binary. Start in the repository root.

```sh
nvm use
node .yarn/releases/yarn-4.19.0.cjs install --immutable
cd example
```

For iOS, use Xcode 27 with an installed simulator runtime. Generate the local Swift packages and Codegen artifacts before opening `ios/GoogleSignInExample.xcodeproj`.

```sh
node node_modules/react-native/cli.js spm update
```

Start Metro with `node node_modules/react-native/cli.js start`. In a second terminal in `example`, run the command for your platform.

```sh
node node_modules/react-native/cli.js run-ios --scheme GoogleSignInExample --mode Debug
node node_modules/react-native/cli.js run-android
```

Android requires JDK 17 and the Android SDK. Gradle signs Debug with your local debug certificate and leaves Release unsigned. If Android rejects an update because the installed example was signed with a different key, uninstall the example and run it again. Uninstalling clears the example's local data.

On iOS, repeat `spm update` after changing native dependencies or clearing `ios/build`.

## Check the module without credentials

1. Launch the iOS simulator app and check that the screen shows **Ready**.
2. Tap **Sign out**. **Provider session cleared** confirms a call to the native module.
3. With no local iOS OAuth configuration, enter `123-example.apps.googleusercontent.com` and tap **Sign in with Google**. The example should report a configuration error without opening the Google sheet. An invalid web ID such as `invalid` exercises the JavaScript check on either platform.

To verify both simulator configurations, run this from `example/ios`.

```sh
for configuration in Debug Release; do
  xcodebuild -project GoogleSignInExample.xcodeproj \
    -scheme GoogleSignInExample -configuration "$configuration" \
    -destination 'generic/platform=iOS Simulator' build || break
done
```

## Test real sign-in

Create the clients in one Google Cloud development project. See [native installation](../docs/installation-guide.md) for platform details.

**Android** — After building Debug, run `./gradlew :app:signingReport` from `example/android`. Register `googlesignin.example` with the **SHA1** shown for the app's `debug` variant. Register each developer's fingerprint separately and keep the keystores local.

**iOS** — Register the bundle ID `googlesignin.example`. From `example`, run `cp ios/OAuth.local.xcconfig.example ios/OAuth.local.xcconfig`. Replace both placeholders with the iOS client ID and its reversed URL scheme. Rebuild the app. The local file is ignored by Git.

**Both platforms** — Enter the project's web client ID on the example screen. No client secret is required.

Cancel the picker, sign in, sign out, then sign in again. Check that the buttons recover after cancellation and that a successful sign-in reports receipt of an ID token. The app never displays or saves the token. [Application sessions](../docs/authentication-guide.md) belong to the consuming app.
