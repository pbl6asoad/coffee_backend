import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";

async function bootstrap() {
  if (import.meta.webpackHot?.data?.closePromise) {
    await import.meta.webpackHot.data.closePromise;
  }

  const app = await NestFactory.create(AppModule, {
    forceCloseConnections: !!import.meta.webpackHot,
  });
  await app.listen(3000);

  if (import.meta.webpackHot) {
    import.meta.webpackHot.accept();
    import.meta.webpackHot.dispose((data: any) => {
      data.closePromise = app.close();
    });
  }
}

void bootstrap();
