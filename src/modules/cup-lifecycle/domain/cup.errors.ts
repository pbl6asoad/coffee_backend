export class CupCannotBeTakenError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CupCannotBeTakenError';
  }
}