import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CoreHealthController } from './core-health.controller.js';
import { TransactionsModule } from './modules/transactions/transactions.module.js';
import { ClientsModule } from './modules/clients/clients.module.js';
import { CafesModule } from './modules/cafes/cafes.module.js';
import { CupsModule } from './modules/cups/cups.module.js';
import { CupLifecycleModule } from './modules/cup-lifecycle/cup-lifecycle.module.js';
import { databaseOptions } from './services/database/database.options.js';
import { DatabaseService } from './services/database/database.service.js';

@Module({
  imports: [
    TypeOrmModule.forRoot(databaseOptions()),
    TransactionsModule,
    ClientsModule,
    CafesModule,
    CupsModule,
    CupLifecycleModule,
  ],
  controllers: [CoreHealthController],
  providers: [DatabaseService],
})
export class AppModule {}
