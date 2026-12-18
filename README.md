# React Native Google Sign-In

Add **Sign in with Google** to a React Native app on Android and iOS. When someone taps your button, `@inoxialabs/react-native-google-sign-in` opens the platform's sign-in flow and returns a Google ID token. Your app exchanges that token for a session with Firebase Authentication or your own backend.

Android uses [Credential Manager](https://developer.android.com/identity/sign-in/credential-manager-siwg-implementation). iOS uses [GoogleSignIn](https://developers.google.com/identity/sign-in/ios/start-integrating) through Swift Package Manager. Both platforms expose the same two TypeScript methods, `signIn` and `signOut`.

**Want to try it first?** Run the [example app](example/README.md). You can check the native module and test sign-out without a Google account, Firebase or a backend.

[Install](#1-install-the-library) · [Google Cloud](#2-create-your-oauth-clients) · [Android](#android) · [iOS](#ios) · [Expo](#expo) · [Sign in](#4-connect-your-sign-in-button) · [Sessions](#5-manage-your-app-session) · [API](#api-reference) · [Troubleshooting](#troubleshooting)

## 1. Install the library

Use **React Native 0.88 or later** with the New Architecture. From your app's root directory, install the package from npm.

```sh
npm install @inoxialabs/react-native-google-sign-in
```

The example uses React Native 0.89.0.

| Platform | Example setup |
| --- | --- |
| Android | API 24+, JDK 17 and Kotlin 2.3.21 |
| iOS | iOS 16+, Swift 6 and Xcode 27 |

**Using React Native 0.88?** Keep your app's existing native setup. If you encounter a Kotlin metadata error or the CLI cannot find your SwiftPM project, see the [Android](docs/installation-guide.md#android) and [SwiftPM](docs/installation-guide.md#swiftpm) notes.

If you're switching from another Google sign-in wrapper, remove any duplicate native registration or SDK linkage first. Run `npx react-native config` to check that React Native discovers this package.

## 2. Create your OAuth clients

Open [Google Auth Platform](https://console.cloud.google.com/auth/clients) in the Google Cloud project for your app. Configure the app's branding and audience if prompted. Under **Clients**, create or reuse the following clients in the same project.

| OAuth client type | What to register | Where you use it |
| --- | --- | --- |
| **Web application** | A client for the service that accepts your ID tokens | Pass this client ID to `GoogleSignIn.signIn()` on **both** platforms. |
| **Android** | The installed app's application ID and signing certificate SHA-1 | Google matches these to your Android build automatically. |
| **iOS** | The app's bundle ID | Set the iOS client ID and its reversed URL scheme in the app. |

**Why do I need a web client for a mobile app?** The web client ID identifies the intended audience of the ID token. The Android and iOS clients identify the apps requesting it. For an Android-only app, create the web and Android clients. For an iOS-only app, create the web and iOS clients.

Copy the **client ID** ending in `.apps.googleusercontent.com`. Keep the web client secret out of the mobile app. If you already use Firebase, check the linked Google Cloud project for existing clients before creating more.

## 3. Set up the native app

### Android

1. Find the `applicationId` of the variant you will install, including any flavor or debug suffix.
2. From your app root, run the [Gradle signing report](https://developers.google.com/android/guides/client-auth) and copy the **SHA1** for that variant.

   ```sh
   cd android
   ./gradlew :app:signingReport
   ```

3. Register each application ID and certificate pair as an Android OAuth client. For builds distributed through Google Play, use the **app signing** certificate from Play Console. The upload key can have a different fingerprint.

The library supplies the Credential Manager and Google ID dependencies. For Google sign-in alone, you can skip `google-services.json`. Test on a device or emulator with Google Play services and a Google account.

### iOS

Set the deployment target to **iOS 16 or later**. Choose the integration your React Native app already uses.

| Your app uses | Run after installing the library | Open in Xcode |
| --- | --- | --- |
| [React Native SwiftPM](https://reactnative.dev/blog/2026/12/09/react-native-0.89) | `npx react-native spm update` from the app root | `.xcodeproj` |
| CocoaPods with dynamic frameworks | `bundle exec pod install` from `ios/` | `.xcworkspace` |

React Native supplies Codegen and autolinking. In the CocoaPods setup, the podspec registers GoogleSignIn through SwiftPM. React Native handles linking, so you can skip adding packages manually in Xcode. See [native installation](docs/installation-guide.md) for details.

#### Register the callback URL

In the app target's `Info.plist`, replace both example values below with the **iOS** client ID and its **iOS URL scheme** from [Google's setup guide](https://developers.google.com/identity/sign-in/ios/start-integrating). If `CFBundleURLTypes` already exists, append the dictionary to its array so existing deep links keep working.

```xml
<key>GIDClientID</key>
<string>123-example-ios.apps.googleusercontent.com</string>
<key>CFBundleURLTypes</key>
<array>
  <dict>
    <key>CFBundleURLSchemes</key>
    <array>
      <string>com.googleusercontent.apps.123-example-ios</string>
    </array>
  </dict>
</array>
```

If you bundle `GoogleService-Info.plist` with a matching `BUNDLE_ID` and a valid `CLIENT_ID`, you can omit `GIDClientID`. An explicit `GIDClientID` takes precedence. The reversed URL scheme is required in either case.

#### Return control to the app

Import `RNGoogleSignIn` in your Swift delegate. On the main thread, give `RNGoogleSignInHandleURL` the first chance to handle each URL. Forward the remaining URLs to your existing link handler.

```swift
import RNGoogleSignIn
import React
import UIKit

// Inside your existing SceneDelegate
func scene(_ scene: UIScene, openURLContexts contexts: Set<UIOpenURLContext>) {
  let remaining = contexts.filter { !RNGoogleSignInHandleURL($0.url) }
  if !remaining.isEmpty {
    RCTLinkingManager.scene(scene, openURLContexts: remaining)
  }
}
```

Also handle `connectionOptions.urlContexts` when the scene is created. The [example SceneDelegate](example/ios/GoogleSignInExample/AppDelegate.swift) shows both entry points. For apps using only an app delegate, call `RNGoogleSignInHandleURL(url)` in `application(_:open:options:)` and return `true` when it handles the URL.

### Expo

Expo is optional. For Expo apps, use SDK 58 or later and a [development build](https://docs.expo.dev/develop/development-builds/introduction/) that includes this native module. Expo Go cannot load it. The [Expo config plugin](plugin/README.md) can set the iOS client ID and URL scheme during prebuild. Your app still handles incoming URLs.

**Rebuild the native app** after installation or changes to the native configuration. Reloading Metro alone only refreshes JavaScript.

## 4. Connect your sign-in button

Pass the **web client ID** as `webClientId` and your session exchange function as `onToken`. The button stays disabled until both the native sign-in and your exchange finish. Cancelling the picker quietly returns the user to the form.

```tsx
import { useState } from 'react';
import { Button, Text, View } from 'react-native';
import { GoogleSignIn } from '@inoxialabs/react-native-google-sign-in';

type Props = {
  webClientId: string;
  onToken: (idToken: string) => Promise<void>;
};

export function GoogleSignInButton({ webClientId, onToken }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function signIn() {
    setBusy(true);
    setError('');
    try {
      const idToken = await GoogleSignIn.signIn(webClientId);
      if (idToken !== null) {
        await onToken(idToken);
      }
    } catch {
      setError('Could not sign in. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View>
      <Button title="Sign in with Google" disabled={busy} onPress={signIn} />
      {error ? <Text accessibilityRole="alert">{error}</Text> : null}
    </View>
  );
}
```

The [example screen](example/src/App.tsx) shows a styled button and operation status. Follow [Google's branding guidelines](https://developers.google.com/identity/branding-guidelines) when designing your own button.

## 5. Manage your app session

The ID token is a short-lived credential. Pass it directly to your authentication service. Keep it out of logs, analytics and local storage.

**With your own backend**, send the ID token over HTTPS. Before creating a session, [verify the token on the server](https://developers.google.com/identity/sign-in/ios/backend-auth), including its signature, issuer, expiry and audience. Use the verified `sub` claim as the Google account identifier.

**With React Native Firebase**, enable the Google provider in Firebase Authentication and use the project's web client ID. If you already have [Firebase Auth](https://rnfirebase.io/auth/social-auth) configured, pass this function as the button's `onToken` prop.

```ts
import { getAuth, GoogleAuthProvider, signInWithCredential } from '@react-native-firebase/auth';

async function signInToFirebase(idToken: string) {
  const credential = GoogleAuthProvider.credential(idToken);
  await signInWithCredential(getAuth(), credential);
}
```

For example, render the button with `webClientId` from your app configuration.

```tsx
<GoogleSignInButton webClientId={webClientId} onToken={signInToFirebase} />
```

**On logout**, end your app's session and call `await GoogleSignIn.signOut()` to clear provider state. Keep app logout independent of provider cleanup errors. Your backend or Firebase manages session restoration and renewal. See [session handling](docs/authentication-guide.md) for failed exchanges and overlapping requests.

## API reference

| Method | Result |
| --- | --- |
| `GoogleSignIn.signIn(webClientId: string)` | `Promise<string \| null>` resolves with a Google ID token on success or `null` on user cancellation. |
| `GoogleSignIn.signOut()` | `Promise<void>` clears provider state, including after a process restart. Existing OAuth grants remain in place. |

Call `signIn` from an explicit user action. There is no separate initialization step. Use the rejected error's `code` to decide how to handle a failure.

TypeScript consumers can import `GoogleSignInErrorCode` with `import type` for the [documented error codes](docs/authentication-guide.md#outcomes). Check the caught value before reading its `code`.

## Test your integration

1. Open the picker and cancel. The button should become available again without starting a session.
2. Sign in and choose an account. Confirm your backend or Firebase accepts the token and creates an app session.
3. Sign out, then sign in again. Verify both operations finish and the app shows the expected account.

The [standalone example](example/README.md#test-real-sign-in) stops at **Received a Google ID token** and discards the token. You can use it to isolate native sign-in from issues in your session exchange.

## Troubleshooting

| Symptom or error code | What to check |
| --- | --- |
| `RNGoogleSignIn` native module missing | Check `npx react-native config`, sync native dependencies and rebuild. In Expo, use a development build. |
| `INVALID_CONFIG` | Pass the web client ID to JavaScript. On iOS, verify the iOS client ID and reversed scheme in the installed app. |
| Google opens but the app never finishes sign-in | Check the iOS URL scheme and both callback entry points in the scene delegate. |
| Android works in Debug but fails after distribution | Compare the installed build's application ID and signing SHA-1 with the Android OAuth client. |
| `IN_PROGRESS` | Wait for the active sign-in or sign-out to finish before starting another operation. |
| `NO_PRESENTER` | Start sign-in from a visible Android activity or active iOS scene. |
| `NO_CREDENTIAL` or `PROVIDER_UNAVAILABLE` | Check the Android device's Google accounts and credential provider. |
| `INVALID_CREDENTIAL` or `SIGN_IN_ERROR` | Check client configuration and allow a user-initiated retry. |
| `SIGN_OUT_ERROR` | Handle provider cleanup separately so the user can still leave the app session. |

Still stuck? [Report a bug](https://github.com/inoxialabs/react-native-google-sign-in/issues/new?template=01-bug-report.yml) with the affected platform and steps to reproduce. Share version details if available. Remove tokens, callback URLs and personal data from logs.

For feature requests, technical improvements or documentation feedback, [choose an issue form](https://github.com/inoxialabs/react-native-google-sign-in/issues/new/choose). Report suspected vulnerabilities privately using the [security policy](SECURITY.md).

## Acknowledgments

React Native Google Sign-In is an independent project by [InoxIA Labs](https://github.com/inoxialabs) designed to simplify Google Sign-In for apps built on React Native's New Architecture. [@JaMinsane](https://github.com/JaMinsane) is the project's lead maintainer.

We thank [Ahmed Sbai](https://github.com/sbaiahmed1) for the [original implementation](https://github.com/sbaiahmed1/react-native-google-auth) on which this library is based.

[Contributing](CONTRIBUTING.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [MIT license](LICENSE)
