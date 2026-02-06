export default {
  // Multi-project config: browser tests (jsdom) + headless SDK tests (node)
  projects: [
    // Browser SDK tests (legacy modal, client, geolocation, etc.)
    {
      displayName: 'browser',
      preset: 'ts-jest/presets/js-with-ts-esm',
      testEnvironment: 'jsdom',
      extensionsToTreatAsEsm: ['.ts'],
      testMatch: [
        '<rootDir>/src/**/*.test.ts',
        '<rootDir>/tests/client.test.ts',
        '<rootDir>/tests/geolocation.test.ts',
      ],
      moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/src/$1',
        '\\.(css|less|scss)$': '<rootDir>/__mocks__/styleMock.js',
      },
      setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
      transform: {
        '^.+\\.tsx?$': ['ts-jest', {
          useESM: true,
          tsconfig: 'tsconfig.browser.json',
        }],
      },
    },
    // Headless SDK tests (node environment, no DOM)
    {
      displayName: 'headless',
      preset: 'ts-jest/presets/js-with-ts-esm',
      testEnvironment: 'node',
      extensionsToTreatAsEsm: ['.ts'],
      testMatch: [
        '<rootDir>/tests/unit/**/*.test.ts',
        '<rootDir>/tests/integration/**/*.test.ts',
      ],
      moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/src/$1',
        '^@midnight-ntwrk/(.*)$': '<rootDir>/__mocks__/midnight-ntwrk.js',
      },
      transform: {
        '^.+\\.tsx?$': ['ts-jest', {
          useESM: true,
          diagnostics: false,
        }],
      },
    },
  ],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/**/*.test.ts',
  ],
};