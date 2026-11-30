import type { Cup } from '../../domain/cup.js';
import type { NewRental } from '../../domain/rental.js';

export interface CupLifecycleWork {
  findCupForUpdate(cupId: number): Promise<Cup | null>;
  clientExists(clientId: number): Promise<boolean>;
  cafeExists(cafeId: number): Promise<boolean>;
  saveCup(cup: Cup): Promise<void>;
  createRental(rental: NewRental): Promise<void>;
}

export interface UnitOfWork {
  run<T>(operation: (work: CupLifecycleWork) => Promise<T>): Promise<T>;
}

export const UNIT_OF_WORK = Symbol('UNIT_OF_WORK');