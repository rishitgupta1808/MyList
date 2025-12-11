import { databaseConfig } from '@config/database.config';

export async function connectDatabase(): Promise<void> {
  await databaseConfig.connect();
}

export async function disconnectDatabase(): Promise<void> {
  await databaseConfig.disconnect();
}

export function isDatabaseHealthy(): boolean {
  return databaseConfig.isHealthy();
}


