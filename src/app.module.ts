import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
// import { AppController } from "./app/app.controller.js";
// import { CatsController } from "./cats/cats.controller.js";
// import { DatabaseService } from "@src/services/database/database.service.js";
import { TransactionsModule } from "./modules/transactions/transactions.module.js";
import { ClientsModule } from "./modules/clients/clients.module.js";
import { CafesModule } from "./modules/cafes/cafes.module.js";
import { CupsModule } from "./modules/cups/cups.module.js";
import { Cafe } from "./modules/cafes/cafe.entity.js";
import { Client } from "./modules/clients/client.entity.js";
import { Cup } from "./modules/cups/cup.entity.js";
import { Transaction } from "./modules/transactions/transaction.entity.js";
// import { CafesController } from './modules/cafes/controller/cafes.controller';
import { CupLifecycleModule } from './modules/cup-lifecycle/cup-lifecycle.module.js';

@Module({
  // controllers: [AppController, CatsController],
  imports: [
    TypeOrmModule.forRoot({
      type: "postgres",
      host: "localhost",
      port: 6060,
      username: "i.yukhimyuk",
      database: "krug",
      entities: [Cafe, Client, Cup, Transaction],
      synchronize: false,
    }),
    TransactionsModule,
    ClientsModule,
    CafesModule,
    CupsModule,
    CupLifecycleModule,
  ],
  // controllers: [CafesController],
  // providers: [DatabaseService],
})
export class AppModule {}
