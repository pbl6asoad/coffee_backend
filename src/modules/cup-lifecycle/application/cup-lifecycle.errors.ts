export class CupLifecycleNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CupLifecycleNotFoundError";
  }
}
