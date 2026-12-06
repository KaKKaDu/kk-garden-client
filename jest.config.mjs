const swcTransform = (syntax) => [
  '@swc/jest',
  {
    jsc: {
      parser: { syntax: 'typescript', tsx: syntax === 'tsx' },
      transform: { react: { runtime: 'automatic' } },
      target: 'es2022',
    },
    module: { type: 'es6' },
  },
];

export default {
  testEnvironment: 'node',
  roots: ['<rootDir>/src', '<rootDir>/env-vars', '<rootDir>/scripts'],
  testMatch: ['**/tests/**/*.test.ts', '**/tests/**/*.test.tsx'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'mjs', 'json'],
  extensionsToTreatAsEsm: ['.ts', '.tsx'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '\\.css$': '<rootDir>/tests-support/style-stub.mjs',
  },
  transform: {
    '^.+\\.ts$': swcTransform('ts'),
    '^.+\\.tsx$': swcTransform('tsx'),
  },
};
