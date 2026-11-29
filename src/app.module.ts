import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AppController } from "./app/app.controller.js";
import { CatsController } from "./cats/cats.controller.js";
import { DatabaseService } from "@src/database/database.service.js";

@Module({
  controllers: [AppController, CatsController],
  imports: [
    TypeOrmModule.forRoot({
      type: "postgres",
      host: "localhost",
      port: 6060,
      username: "i.yukhimyuk",
      database: "krug",
      synchronize: false,
    }),
  ],
  providers: [DatabaseService],
})
export class AppModule {}
