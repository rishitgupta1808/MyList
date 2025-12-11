import { GenericContainer, StartedTestContainer, Wait } from 'testcontainers';

let mongoContainer: StartedTestContainer;
let redisContainer: StartedTestContainer;

export async function setupTestEnvironment() {
  mongoContainer = await new GenericContainer('mongo:7')
    .withExposedPorts(27017)
    .withEnvironment({
      MONGO_INITDB_ROOT_USERNAME: 'admin',
      MONGO_INITDB_ROOT_PASSWORD: 'password',
    })
    .withWaitStrategy(Wait.forLogMessage('Waiting for connections'))
    .start();

  redisContainer = await new GenericContainer('redis:7-alpine')
    .withExposedPorts(6379)
    .withWaitStrategy(Wait.forLogMessage('Ready to accept connections'))
    .start();

  const mongoPort = mongoContainer.getMappedPort(27017);
  const redisPort = redisContainer.getMappedPort(6379);

  process.env.MONGODB_URI = `mongodb://admin:password@localhost:${mongoPort}/test?authSource=admin`;
  process.env.REDIS_URL = `redis://localhost:${redisPort}`;
  process.env.NODE_ENV = 'test';
  process.env.LOG_LEVEL = 'error';
}

export async function teardownTestEnvironment() {
  if (mongoContainer) {
    await mongoContainer.stop();
  }
  if (redisContainer) {
    await redisContainer.stop();
  }
}

