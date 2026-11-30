import { CupCannotBeTakenError } from './cup.errors.js';

export type CupStatus = 'ready' | 'dirty' | 'archived' | 'taken';

export class Cup {
  constructor(
    public readonly id: number,
    public readonly depositAmount: string,
    private _status: CupStatus,
    private _holderType: 'cafe' | 'client',
    private _holderCafeId: number | null,
    private _holderClientId: number | null,
  ) {}

  get status(): CupStatus {
    return this._status;
  }

  get holderType(): 'cafe' | 'client' {
    return this._holderType;
  }

  get holderCafeId(): number | null {
    return this._holderCafeId;
  }

  get holderClientId(): number | null {
    return this._holderClientId;
  }

  takeBy(clientId: number, cafeId: number): void {
    if (this._status !== 'ready') {
      throw new CupCannotBeTakenError('Стакан не готов к выдаче');
    }

    if (this._holderType !== 'cafe' || this._holderCafeId !== cafeId) {
      throw new CupCannotBeTakenError('Стакан не находится в этой кофейне');
    }

    this._status = 'taken';
    this._holderType = 'client';
    this._holderCafeId = null;
    this._holderClientId = clientId;
  }
}