module.exports = {
  preset: 'react-native',
  rootDir: '.',
  testMatch: ['<rootDir>/tests/**/*.test.ts'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx'],
  transform: {
    '^.+\\.(js|ts|tsx)$': 'babel-jest',
  },
  transformIgnorePatterns: ['node_modules/(?!(react-native|@react-native)/)'],
  moduleNameMapper: {
    '^react-native-justtrack-sdk$': '<rootDir>/src/index',
  },
  setupFilesAfterEnv: ['<rootDir>/tests/setup.ts'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.test.ts',
    '!src/NativeJustTrackSdkInternalBridge.ts',
  ],
  coverageDirectory: '<rootDir>/coverage',
  coverageReporters: ['text'],
  testEnvironment: 'node',
};
