#import "GoogleAuthModule.h"

#import "GoogleAuthInterop.h"

@implementation GoogleAuthModule

+ (NSString *)moduleName {
  return @"GoogleAuth";
}

+ (BOOL)requiresMainQueueSetup {
  return NO;
}

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params {
  return std::make_shared<facebook::react::NativeGoogleAuthSpecJSI>(params);
}

- (void)signIn:(NSString *)webClientId
       resolve:(RCTPromiseResolveBlock)resolve
        reject:(RCTPromiseRejectBlock)reject {
  GoogleAuthSignInUser(webClientId, resolve, reject);
}

- (void)signOut:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject {
  GoogleAuthSignOut(resolve, reject);
}

@end
