import { Cafe } from '../../modules/cafes/cafe.entity.js';
import { Client } from '../../modules/clients/client.entity.js';
import { Cup } from '../../modules/cups/cup.entity.js';
import dataSource from './data-source.js';

const qrCode = 'df53d030-c003-4198-8dfa-cac40f40b2ef';
const visitorContact = '+12025550124';

await dataSource.initialize();
try {
  const fixture = await dataSource.transaction(async (manager) => {
    const cafes = manager.getRepository(Cafe);
    const visitors = manager.getRepository(Client);
    const cups = manager.getRepository(Cup);

    const cafe = await cafes.findOneBy({ name: 'Круг Lab' })
      ?? await cafes.save({ name: 'Круг Lab' });
    const visitor = await visitors.findOneBy({ contact: visitorContact })
      ?? await visitors.save({ name: 'Тестовый посетитель', contact: visitorContact });
    const cup = await cups.findOneBy({ qr_code: qrCode })
      ?? await cups.save({ qr_code: qrCode, status: 'ready', holder_type: 'cafe', holder_cafe_id: cafe.id });

    return { cafe_id: cafe.id, client_id: visitor.id, cup_id: cup.id, qr_code: cup.qr_code, cup_status: cup.status };
  });

  process.stdout.write(`${JSON.stringify(fixture, null, 2)}\n`);
} finally {
  await dataSource.destroy();
}
