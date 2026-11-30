import { CupLifecycleNotFoundError } from '../cup-lifecycle.errors.js';
import type { UnitOfWork } from '../ports/unit-of-work.js';

export interface TakeCupCommand {
    cupId: number;
    clientId: number;
    cafeId: number;
    takenAt: Date;
}

export class TakeCupUseCase {
  constructor(private readonly unitOfWork: UnitOfWork) {}

  async execute(command: TakeCupCommand): Promise<void> {
    await this.unitOfWork.run(async (work) => {
      const cup = await work.findCupForUpdate(command.cupId);

      if (!cup) {
        throw new CupLifecycleNotFoundError('Стакан не найден');
      }

      if (!(await work.clientExists(command.clientId))) {
        throw new CupLifecycleNotFoundError('Клиент не найден');
      }

      if (!(await work.cafeExists(command.cafeId))) {
        throw new CupLifecycleNotFoundError('Кофейня не найдена');
      }

      cup.takeBy(command.clientId, command.cafeId);

      await work.saveCup(cup);

      await work.createRental({
        cupId: cup.id,
        clientId: command.clientId,
        fromCafeId: command.cafeId,
        takenAt: command.takenAt,
        depositAmount: cup.depositAmount,
      });
    });
  }
}