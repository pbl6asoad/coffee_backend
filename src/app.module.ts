import { Module } from "@nestjs/common";
import { AppController } from "./app/app.controller.js";
import { CatsController } from './cats/cats.controller.js';

@Module({
  controllers: [AppController, CatsController],
})
export class AppModule {}
