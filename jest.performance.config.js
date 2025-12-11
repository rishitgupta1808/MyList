module.exports = {
  ...require('./jest.config'),
  testMatch: ['**/test/performance/**/*.test.ts'],
  testTimeout: 120000,
};


