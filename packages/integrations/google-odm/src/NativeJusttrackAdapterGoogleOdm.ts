import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

export interface Spec extends TurboModule {
  registerAdapter(): Promise<boolean>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('JusttrackAdapterGoogleOdm');
