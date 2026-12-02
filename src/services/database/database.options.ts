import type { DataSourceOptions } from 'typeorm';
import { Cafe } from '../../modules/cafes/cafe.entity.js';
import { Client } from '../../modules/clients/client.entity.js';
import { Cup } from '../../modules/cups/cup.entity.js';
import { Transaction } from '../../modules/transactions/transaction.entity.js';
import { InitialCoreSchema1796212800000 } from './migrations/1796212800000-initial-core-schema.js';

export function databaseOptions(): DataSourceOptions {
  const url = process.env.DATABASE_URL;

  if (!url) {
    throw new Error('Для запуска Core и миграций задайте DATABASE_URL. Для стенда используйте .env.example.');
  }

  return {
    type: 'postgres',
    url,
    entities: [Cafe, Client, Cup, Transaction],
    migrations: [InitialCoreSchema1796212800000],
    synchronize: false,
    migrationsRun: false,
  };
}
