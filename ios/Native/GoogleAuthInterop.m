#import "GoogleAuthInterop.h"
#import "include/GoogleAuthURL.h"

#if SWIFT_PACKAGE
@import GoogleAuthSwift;
#else
#import <GoogleAuth/GoogleAuth-Swift.h>
#endif

BOOL GoogleAuthHandleURL(NSURL *url) {
  return [GoogleAuthSignIn.shared handleURL:url];
}

void GoogleAuthSignInUser(NSString *webClientId, RCTPromiseResolveBlock resolve, RCTPromiseRejectBlock reject) {
  dispatch_async(dispatch_get_main_queue(), ^{
    [GoogleAuthSignIn.shared signInWithWebClientID:webClientId resolve:resolve reject:reject];
  });
}

void GoogleAuthSignOut(RCTPromiseResolveBlock resolve, RCTPromiseRejectBlock reject) {
  dispatch_async(dispatch_get_main_queue(), ^{
    [GoogleAuthSignIn.shared signOut:resolve reject:reject];
  });
}
