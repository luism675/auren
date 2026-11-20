export interface IdGenerator {
  nuevo(): string;
}

export class UuidGenerator implements IdGenerator {
  nuevo(): string {
    return crypto.randomUUID();
  }
}
