module.exports = {
  ...require('./jest.config'),
  testMatch: ['**/test/integration/**/*.test.ts'],
  testTimeout: 60000,
};


