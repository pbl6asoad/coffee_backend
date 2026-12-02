import { createGateway } from './app.js';

const app = await createGateway();
await app.listen(3000, '127.0.0.1');
process.stdout.write(`Swagger UI: ${await app.getUrl()}/docs\n`);
