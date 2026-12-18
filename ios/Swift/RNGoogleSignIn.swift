import Foundation
internal import GoogleSignIn
import UIKit

public typealias RNGoogleSignInResolve = @Sendable (Any?) -> Void
public typealias RNGoogleSignInReject = @Sendable (String?, String?, Error?) -> Void

@MainActor
@objc(RNGoogleSignInProvider)
public final class RNGoogleSignInProvider: NSObject {
    @objc public static let shared = RNGoogleSignInProvider()

    private var presenting = false

    private override init() {
        super.init()
    }

    private static func clientID() -> String? {
        let bundle = Bundle.main
        let client: String
        if let id = bundle.object(forInfoDictionaryKey: "GIDClientID") as? String {
            client = id
        } else {
            guard let url = bundle.url(forResource: "GoogleService-Info", withExtension: "plist"),
                  let plist = try? NSDictionary(contentsOf: url, error: ()),
                  let id = plist["CLIENT_ID"] as? String,
                  plist["BUNDLE_ID"] as? String == bundle.bundleIdentifier else { return nil }
            client = id
        }

        // Match GoogleSignIn's case-insensitive scheme check before presenting.
        // An unregistered scheme raises an Objective-C exception in the SDK.
        let expectedScheme = scheme(for: client)
        guard client.range(of: #"^[0-9]+-[a-zA-Z0-9_-]+\.apps\.googleusercontent\.com$"#,
                           options: .regularExpression) != nil,
              let types = bundle.object(forInfoDictionaryKey: "CFBundleURLTypes") as? [[String: Any]],
              types.contains(where: { type in
                  let schemes = type["CFBundleURLSchemes"] as? [String] ?? []
                  return schemes.contains { $0.lowercased() == expectedScheme }
              }) else { return nil }
        return client
    }

    private static func scheme(for clientID: String) -> String {
        clientID.split(separator: ".").reversed().joined(separator: ".").lowercased()
    }

    @objc(handleURL:)
    public func handleURL(_ url: URL) -> Bool {
        guard let scheme = url.scheme?.lowercased(), scheme.hasPrefix("com.googleusercontent.apps."),
              let client = Self.clientID(), scheme == Self.scheme(for: client) else { return false }
        _ = GIDSignIn.sharedInstance.handle(url)
        return true
    }

    @objc(signInWithWebClientID:resolve:reject:)
    public func signIn(_ webClientID: String, resolve: @escaping RNGoogleSignInResolve, reject: @escaping RNGoogleSignInReject) {
        guard !presenting else {
            reject("IN_PROGRESS", "A Google sign-in is in progress.", nil)
            return
        }
        guard let client = Self.clientID(), !webClientID.isEmpty else {
            reject("INVALID_CONFIG", "Check the Google clients and the registered URL scheme.", nil)
            return
        }
        guard let presenter = presentingViewController() else {
            reject("NO_PRESENTER", "Google sign-in requires an active scene.", nil)
            return
        }

        presenting = true
        let sdk = GIDSignIn.sharedInstance
        sdk.configuration = GIDConfiguration(clientID: client, serverClientID: webClientID)
        sdk.signIn(withPresenting: presenter) { result, error in
            // The SDK invokes completion on the main queue. Keep Google SDK objects local.
            let token = result?.user.idToken?.tokenString
            let failure = error as NSError?
            MainActor.assumeIsolated {
                self.presenting = false
                if let failure {
                    if failure.domain == kGIDSignInErrorDomain,
                       failure.code == GIDSignInError.canceled.rawValue {
                        // RN maps nil to undefined. Only an explicit null means cancellation.
                        resolve(NSNull())
                    } else {
                        reject("SIGN_IN_ERROR", "Google sign-in failed.", nil)
                    }
                } else if let token, !token.isEmpty {
                    resolve(token)
                } else {
                    GIDSignIn.sharedInstance.signOut()
                    reject("INVALID_CREDENTIAL", "Google did not return an ID token.", nil)
                }
            }
        }
    }

    @objc(signOut:reject:)
    public func signOut(_ resolve: RNGoogleSignInResolve, reject: RNGoogleSignInReject) {
        guard !presenting else {
            reject("IN_PROGRESS", "A Google sign-in is in progress.", nil)
            return
        }
        GIDSignIn.sharedInstance.signOut()
        resolve(nil)
    }

    private func presentingViewController() -> UIViewController? {
        let window = UIApplication.shared.connectedScenes
            .compactMap { $0 as? UIWindowScene }
            .filter { $0.activationState == .foregroundActive }
            .compactMap(\.keyWindow)
            .first
        guard var controller = window?.rootViewController else { return nil }
        while let presented = controller.presentedViewController {
            guard !presented.isBeingDismissed else { return nil }
            controller = presented
        }
        return controller
    }
}
