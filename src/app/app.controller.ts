import { Controller, Get } from "@nestjs/common";

@Controller("kek")
export class AppController {
  @Get()
  hello(): string {
    return "Hello world";
  }
}
