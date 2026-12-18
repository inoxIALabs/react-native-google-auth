#import "RNGoogleSignInInterop.h"
#import "include/RNGoogleSignIn/RNGoogleSignInURL.h"

#if SWIFT_PACKAGE
@import RNGoogleSignInSwift;
#else
#import <RNGoogleSignIn/RNGoogleSignIn-Swift.h>
#endif

BOOL RNGoogleSignInHandleURL(NSURL *url) {
  return [RNGoogleSignInProvider.shared handleURL:url];
}

void RNGoogleSignInSignInUser(NSString *webClientId, RCTPromiseResolveBlock resolve, RCTPromiseRejectBlock reject) {
  dispatch_async(dispatch_get_main_queue(), ^{
    [RNGoogleSignInProvider.shared signInWithWebClientID:webClientId resolve:resolve reject:reject];
  });
}

void RNGoogleSignInSignOut(RCTPromiseResolveBlock resolve, RCTPromiseRejectBlock reject) {
  dispatch_async(dispatch_get_main_queue(), ^{
    [RNGoogleSignInProvider.shared signOut:resolve reject:reject];
  });
}
