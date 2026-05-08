import { createBaseConfig } from './eslint-base.js';

export default function createIntegrationConfig(baseDirectory) {
  return createBaseConfig(baseDirectory, ['lib/']);
}
