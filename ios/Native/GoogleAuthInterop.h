#import <React/RCTBridgeModule.h>

FOUNDATION_EXPORT void GoogleAuthSignInUser(NSString *webClientId,
                                            RCTPromiseResolveBlock resolve,
                                            RCTPromiseRejectBlock reject);
FOUNDATION_EXPORT void GoogleAuthSignOut(RCTPromiseResolveBlock resolve, RCTPromiseRejectBlock reject);
