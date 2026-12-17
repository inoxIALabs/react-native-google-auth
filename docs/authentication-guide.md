# Authentication

Start one request when the user presses the Google button. Disable the button during the request. Android uses [GetSignInWithGoogleOption](https://developer.android.com/identity/sign-in/credential-manager-siwg-implementation) with the web client ID. iOS presents [GoogleSignIn](https://developers.google.com/identity/sign-in/ios/sign-in) using the active scene and the registered iOS client. The module never opens a second chooser on dismissal.

The [example](../example/README.md) reports receipt of a token and discards it. It does not sign the user into a backend. For interactive checks, use your own development OAuth project and keep credentials out of CI.

## Session ownership

Pass the Google ID token directly to the host's authentication provider. For [React Native Firebase](https://rnfirebase.io/auth/social-auth), use `GoogleAuthProvider.credential(idToken)` with `signInWithCredential`. Firebase restores the application session and renews its own tokens. The module has no profile cache, background login, refresh API or extra authorization scopes.

After a failed exchange, clear the newly opened provider session if there is no valid application session. On logout, discard late picker results, finish any in-flight exchange before ending the app session and serialize the next sign-in with provider cleanup. Provider cleanup failures must not prevent app logout. Google account revocation is separate.

## Outcomes

| Result | Handling |
|---|---|
| Nonempty string | Exchange once. Never log or persist the token. |
| `null` | User cancelled. Return to the form without retrying or reporting an error. |
| `INVALID_CONFIG` | Check the web client ID. On iOS, check the native client ID and its reversed URL scheme, then rebuild after changing either. |
| `IN_PROGRESS` | Wait for the existing operation. |
| `NO_PRESENTER` | Wait for the foreground Android activity or active iOS scene. |
| `PROVIDER_UNAVAILABLE`, `NO_CREDENTIAL` | Check available credential providers or accounts on Android. |
| `INVALID_CREDENTIAL`, `SIGN_IN_ERROR` | Offer a user-initiated retry. Check client configuration and signing certificates. |
| `SIGN_OUT_ERROR` | Handle provider cleanup failure independently of app logout. |
