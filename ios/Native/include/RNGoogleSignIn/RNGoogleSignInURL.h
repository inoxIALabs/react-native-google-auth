#import <Foundation/Foundation.h>

// Call on the main thread. An OAuth callback belongs to Google even if the
// original request no longer exists after a cold start.
FOUNDATION_EXPORT BOOL RNGoogleSignInHandleURL(NSURL * _Nonnull url);
