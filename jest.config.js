const rnPreset = require('@react-native/jest-preset');

module.exports = {
  rootDir: '.',
  roots: ['<rootDir>/src'],

  haste: rnPreset.haste,
  resolver: rnPreset.resolver,
  testEnvironment: rnPreset.testEnvironment,
  setupFiles: [...(rnPreset.setupFiles || [])],

  transform: {
    '^.+\\.[tj]sx?$': [
      'babel-jest',
      {
        presets: ['@react-native/babel-preset'],
        plugins: ['@babel/plugin-transform-modules-commonjs'],
      },
    ],
    ...(rnPreset.transform || {}),
  },
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native(-community)?|@shopify/flash-list)/)',
  ],

  testMatch: [
    '<rootDir>/src/__tests__/**/*.test.ts',
    '<rootDir>/src/__tests__/**/*.test.tsx',
  ],
  testPathIgnorePatterns: [
    '/node_modules/',
    '/dist/',
    '/src/__tests__/hooks/',
    '/src/__tests__/integration/',
  ],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  moduleNameMapper: {
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    '^@/(.*)$': '<rootDir>/src/$1',
    ...(rnPreset.moduleNameMapper || {}),
  },
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/app/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
  ],
  coverageDirectory: 'coverage',
  coverageThreshold: {
    global: {
      branches: 50,
      functions: 50,
      lines: 50,
      statements: 50,
    },
  },
};
