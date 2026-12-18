# Contributing to @inoxialabs/react-native-google-sign-in

Welcome to InoxIA Labs. A clearer setup step, a reproducible bug report or a small test can help someone integrate Google Sign-In. You can contribute without a Google account or access to both mobile platforms.

## Getting started

Read the [code of conduct](CODE_OF_CONDUCT.md) and [search existing issues](https://github.com/inoxialabs/react-native-google-sign-in/issues) for related work. Small fixes and documentation edits can go straight to a pull request. For a public API change or a new dependency, start a discussion in an issue so we can agree on the scope before you write code.

For suspected vulnerabilities, follow the [security policy](SECURITY.md). Keep sensitive details out of public reports.

## Ways to contribute

| You want to… | Start here |
| --- | --- |
| Report unexpected behavior or a build failure | [Bug report](https://github.com/inoxialabs/react-native-google-sign-in/issues/new?template=01-bug-report.yml) |
| Propose a new capability for consuming apps | [Feature request](https://github.com/inoxialabs/react-native-google-sign-in/issues/new?template=02-feature-request.yml) |
| Improve native integration, tooling or performance | [Technical improvement](https://github.com/inoxialabs/react-native-google-sign-in/issues/new?template=03-technical-improvement.yml) |
| Clarify a guide or suggest an example | [Documentation](https://github.com/inoxialabs/react-native-google-sign-in/issues/new?template=04-documentation.yml) |

Use a [blank issue](https://github.com/inoxialabs/react-native-google-sign-in/issues/new) if none of these fit.

### Reporting bugs

Describe what happened, the steps leading up to it and the affected platform. If available, include the library and React Native versions, the OS and the error code. For iOS, mention SwiftPM or CocoaPods. For Expo, include the SDK version. A minimal reproduction helps but is optional.

### Proposing features

Describe the use case and what the current API makes difficult. A short example of the desired call is useful. For platform-specific features, explain what callers on the other platform should expect.

## Project structure

| Location | Responsibility |
| --- | --- |
| [src/](src/) | Public TypeScript API, TurboModule specification and unit tests |
| [android/](android/) | Kotlin implementation using Credential Manager |
| [ios/](ios/) | Swift implementation and Objective-C++ bridge |
| [Package.swift](Package.swift) and [RNGoogleSignIn.podspec](RNGoogleSignIn.podspec) | SwiftPM and CocoaPods integration |
| [plugin/](plugin/) | Expo config plugin, compiled by the root package |
| [example/](example/) | Yarn workspace that loads the local library |
| [docs/](docs/) | Native installation and authentication guides |

## Development setup

Use the Node.js version in [`.nvmrc`](.nvmrc) and the bundled Yarn binary. Android development needs JDK 17 and the Android SDK. For iOS, use Xcode 27 with a simulator runtime.

Fork the repository, clone your fork and create a branch from `main`. From the repository root, run the following commands.

```sh
nvm use
node .yarn/releases/yarn-4.19.0.cjs install --immutable
```

If `yarn` is unavailable, substitute `node .yarn/releases/yarn-4.19.0.cjs` for `yarn` in commands run from the root. To enable local commit checks, run `yarn lefthook install`.

### Running the example

Follow the [example setup guide](example/README.md#run-from-a-clean-checkout) to start Metro and launch the app. Metro loads the local TypeScript sources. Rebuild the app after changing native code. You can [check the module without credentials](example/README.md#check-the-module-without-credentials).

## Development guidelines

Keep the public API small and consistent across platforms. The library returns a Google ID token. The consuming app owns the [application session](docs/authentication-guide.md). Keep Firebase and backend-specific logic in the consuming app.

- **TypeScript** — Preserve the distinction between cancellation and failure. When changing the TurboModule spec, update both native implementations and check Codegen.
- **Android** — Use Credential Manager and the official Google ID SDK. Check cancellation, overlapping requests and cleanup when changing the sign-in flow.
- **iOS** — Keep SwiftPM and CocoaPods hosts working with one copy of GoogleSignIn. Preserve unrelated URL callbacks. See [native installation](docs/installation-guide.md#ios).
- **Expo** — Keep Expo optional. The [plugin](plugin/README.md) should preserve existing URL schemes and produce the same configuration when run twice.

Use placeholders in examples, logs and screenshots. Keep credentials, local OAuth settings and build products out of Git.

## Testing

Choose checks that cover your change. For documentation edits, review the rendered Markdown, links and commands. For code changes, run the following from the repository root.

```sh
yarn lint
yarn typecheck
yarn test
git diff --check
```

| Change | Additional checks |
| --- | --- |
| Authentication behavior | Add regression coverage in [src/__tests__/](src/__tests__/). Exercise the affected flow in the example when possible. |
| Android or iOS | Build the affected platform and describe the device or simulator used. |
| Android module | From `example/android`, run `./gradlew :inoxialabs_react-native-google-sign-in:testDebugUnitTest`. For sign-in, follow the [local signing instructions](example/README.md#test-real-sign-in). |
| iOS dependencies | Run `node node_modules/react-native/cli.js spm update` from `example/`. Review the generated project changes and the app's `Package.resolved`. |
| Expo plugin | Run `yarn build:plugin` and verify the iOS configuration with a sample client ID. |
| Packaging or exports | Run `yarn prepare` and `npm pack --dry-run`. Check the entry points, type declarations and native files. |

CI runs lint, type checks and unit tests, compares npm and Yarn archive contents, and builds the Android example and both iOS simulator configurations. If you cannot run a platform check locally, mention it in your pull request.

## Commits and pull requests

Use [Conventional Commits](https://www.conventionalcommits.org/). For example, `fix(android): handle a cancelled account picker` or `docs(ios): clarify URL forwarding`.

1. Keep the change focused on one problem. Include relevant tests and documentation.
2. Open a pull request against `main`. Describe the reason for the change and link an issue if one exists.
3. Summarize the checks you ran and their results. Mention compatibility changes and any migration steps.
4. Respond to review feedback and investigate failing checks. Maintainers review behavior, compatibility and test coverage before merging.

## Release checks for maintainers

- Install the packed library in a clean app. Check JavaScript exports, types, native sources, Codegen, SwiftPM, the podspec and the Expo plugin.
- Verify the SwiftPM example and a CocoaPods host. Confirm that each app links one copy of GoogleSignIn.
- Follow the [interactive checks](example/README.md#test-real-sign-in) on both platforms with a dedicated development project. Repeat them when upgrading either native Google SDK.

Maintainers create version commits, Git tags and releases manually. CI verifies the package without publishing it.
