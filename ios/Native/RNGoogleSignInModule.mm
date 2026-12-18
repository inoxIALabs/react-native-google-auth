#import "RNGoogleSignInModule.h"

#import "RNGoogleSignInInterop.h"

@implementation RNGoogleSignInModule

+ (NSString *)moduleName {
  return @"RNGoogleSignIn";
}

+ (BOOL)requiresMainQueueSetup {
  return NO;
}

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params {
  return std::make_shared<facebook::react::NativeGoogleSignInSpecJSI>(params);
}

- (void)signIn:(NSString *)webClientId
       resolve:(RCTPromiseResolveBlock)resolve
        reject:(RCTPromiseRejectBlock)reject {
  RNGoogleSignInSignInUser(webClientId, resolve, reject);
}

- (void)signOut:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject {
  RNGoogleSignInSignOut(resolve, reject);
}

@end
