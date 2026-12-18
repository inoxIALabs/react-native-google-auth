#import <React/RCTBridgeModule.h>

FOUNDATION_EXPORT void RNGoogleSignInSignInUser(NSString *webClientId,
                                                RCTPromiseResolveBlock resolve,
                                                RCTPromiseRejectBlock reject);
FOUNDATION_EXPORT void RNGoogleSignInSignOut(RCTPromiseResolveBlock resolve,
                                             RCTPromiseRejectBlock reject);
