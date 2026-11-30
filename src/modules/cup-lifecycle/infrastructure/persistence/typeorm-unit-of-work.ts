import { DataSource } from 'typeorm';
import type { EntityManager } from 'typeorm';

import { Cafe } from '../../../cafes/cafe.entity.js';
import { Client } from '../../../clients/client.entity.js';
import { Cup as CupEntity } from '../../../cups/cup.entity.js';
import { Transaction } from '../../../transactions/transaction.entity.js';

import { Cup } from '../../domain/cup.js';
import type { NewRental } from '../../domain/rental.js';
import type {
  CupLifecycleWork,
  UnitOfWork,
} from '../../application/ports/unit-of-work.js';

export class TypeOrmUnitOfWork implements UnitOfWork {
  constructor(private readonly dataSource: DataSource) {}

  async run<T>(
    operation: (work: CupLifecycleWork) => Promise<T>,
  ): Promise<T> {
    return this.dataSource.transaction(async (manager) => {
      const work = new TypeOrmCupLifecycleWork(manager);
      return operation(work);
    });
  }
}

class TypeOrmCupLifecycleWork implements CupLifecycleWork {
  constructor(private readonly manager: EntityManager) {}

  async findCupForUpdate(cupId: number): Promise<Cup | null> {
    const cupEntity = await this.manager.getRepository(CupEntity).findOne({
      where: { id: cupId },
      lock: { mode: 'pessimistic_write' },
    });

    if (!cupEntity) {
      return null;
    }

    return new Cup(
      cupEntity.id,
      cupEntity.deposit_amount,
      cupEntity.status,
      cupEntity.holder_type,
      cupEntity.holder_cafe_id,
      cupEntity.holder_client_id,
    );
  }

  async clientExists(clientId: number): Promise<boolean> {
    return this.manager.getRepository(Client).existsBy({ id: clientId });
  }

  async cafeExists(cafeId: number): Promise<boolean> {
    return this.manager.getRepository(Cafe).existsBy({ id: cafeId });
  }

  async saveCup(_cup: Cup): Promise<void> {
    const result = await this.manager.getRepository(CupEntity).update(_cup.id, {
        status: _cup.status,
        holder_type: _cup.holderType,
        holder_cafe_id: _cup.holderCafeId,
        holder_client_id: _cup.holderClientId
    })
    
    if(result.affected !== 1) {
        throw new Error('Не удалось сохранить стакан');  
    }
  }

  async createRental(_rental: NewRental): Promise<void> {
    await this.manager.getRepository(Transaction).insert({
        cup_id: _rental.cupId,
        client_id: _rental.clientId,
        from_cafe: _rental.fromCafeId,
        taken_at: _rental.takenAt,
        deposit_amount: _rental.depositAmount,
        to_cafe: null,
        returned_at: null,
    })
  }
}