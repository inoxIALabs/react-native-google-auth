import GoogleAuth
import React
import React_RCTAppDelegate
import ReactAppDependencyProvider
import UIKit

@main
class AppDelegate: UIResponder, UIApplicationDelegate {}

class SceneDelegate: RCTDefaultReactNativeFactoryDelegate, UIWindowSceneDelegate {
  var window: UIWindow?
  private var reactNativeFactory: RCTReactNativeFactory?

  func scene(
    _ scene: UIScene,
    willConnectTo session: UISceneSession,
    options connectionOptions: UIScene.ConnectionOptions
  ) {
    guard let windowScene = scene as? UIWindowScene else { return }

    let urls = connectionOptions.urlContexts
    let remaining = urls.filter { !GoogleAuthHandleURL($0.url) }
    let consumedGoogleURL = remaining.count != urls.count

    dependencyProvider = RCTAppDependencyProvider()
    let factory = RCTReactNativeFactory(delegate: self)
    reactNativeFactory = factory
    window = UIWindow(windowScene: windowScene)

    factory.startReactNative(
      withModuleName: "GoogleAuthExample",
      in: window,
      connectionOptions: consumedGoogleURL ? nil : connectionOptions
    )
    if consumedGoogleURL {
      // The original options also contain the OAuth callback. Forward only unrelated links.
      if !remaining.isEmpty {
        RCTLinkingManager.scene(scene, openURLContexts: remaining)
      }
      for activity in connectionOptions.userActivities {
        RCTLinkingManager.scene(scene, continue: activity)
      }
    }
  }

  func scene(_ scene: UIScene, openURLContexts contexts: Set<UIOpenURLContext>) {
    let otherContexts = contexts.filter { !GoogleAuthHandleURL($0.url) }
    if !otherContexts.isEmpty {
      RCTLinkingManager.scene(scene, openURLContexts: otherContexts)
    }
  }

  func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
    RCTLinkingManager.scene(scene, continue: userActivity)
  }

  override func bundleURL() -> URL? {
#if DEBUG
    RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
#else
    Bundle.main.url(forResource: "main", withExtension: "jsbundle")
#endif
  }
}
