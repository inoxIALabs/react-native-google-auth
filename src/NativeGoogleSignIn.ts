import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

export interface Spec extends TurboModule {
  signIn(webClientId: string): Promise<string | null>;
  signOut(): Promise<void>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('RNGoogleSignIn');
