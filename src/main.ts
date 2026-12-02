import "reflect-metadata";
import type { IncomingMessage, ServerResponse } from "node:http";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";

async function bootstrap() {
  if (import.meta.webpackHot?.data?.closePromise) {
    await import.meta.webpackHot.data.closePromise;
  }

  const port = Number(process.env.CORE_PORT ?? 3001);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('CORE_PORT должен быть целым числом от 1 до 65535.');
  }

  const app = await NestFactory.create(AppModule, {
    forceCloseConnections: !!import.meta.webpackHot,
  });

  const instance = process.env.CORE_INSTANCE;
  if (instance) {
    app.use((_request: IncomingMessage, response: ServerResponse, next: () => void) => {
      response.setHeader('X-Backend-Instance', instance);
      next();
    });
  }

  await app.listen(port, '127.0.0.1');

  if (import.meta.webpackHot) {
    import.meta.webpackHot.accept();
    import.meta.webpackHot.dispose((data: any) => {
      data.closePromise = app.close();
    });
  }
}

void bootstrap();
