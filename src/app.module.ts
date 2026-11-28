import { Module } from "@nestjs/common";
import { AppController } from "./app/app.controller.js";

@Module({
  controllers: [AppController],
})
export class AppModule {}
