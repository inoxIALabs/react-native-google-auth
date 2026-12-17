# Expo configuration

On Expo SDK 58 or later, add this entry to the `plugins` array in your app configuration. Replace the example value with your **iOS** OAuth client ID.

```json
["@inoxialabs/react-native-google-auth", { "iosClientId": "123-example.apps.googleusercontent.com" }]
```

The plugin sets GIDClientID and registers its reversed URL scheme. The host owns Firebase files and URL forwarding. Follow the [native installation guide](../docs/installation-guide.md) before building the app. Pass the web client ID directly to GoogleAuth.signIn on both platforms.
