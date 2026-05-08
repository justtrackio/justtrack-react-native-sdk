import { createBaseConfig } from '@justtrack/react-native-config/eslint-base';
import jsdoc from 'eslint-plugin-jsdoc';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const baseConfig = createBaseConfig(__dirname);

export default [
  ...baseConfig,
  {
    plugins: {
      jsdoc,
    },
    rules: {
      'jsdoc/require-jsdoc': [
        'error',
        {
          publicOnly: {
            esm: true,
            cjs: true,
            window: false,
            ancestorsOnly: false,
          },
          require: {
            FunctionDeclaration: true,
            MethodDefinition: true,
            ClassDeclaration: true,
          },
          contexts: ['ExportNamedDeclaration', 'ExportDefaultDeclaration'],
        },
      ],
      'jsdoc/check-alignment': 'error',
      'jsdoc/check-syntax': 'error',
      'jsdoc/require-description': 'error',
    },
    settings: {
      jsdoc: {
        mode: 'typescript',
      },
    },
  },
];

