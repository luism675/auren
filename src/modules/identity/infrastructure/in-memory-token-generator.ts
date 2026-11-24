import type { TokenGenerator } from "../domain/token-generator";

/** Generador determinista de tokens para pruebas unitarias. */
export class InMemoryTokenGenerator implements TokenGenerator {
  private seq = 0;

  generar(): string {
    this.seq += 1;
    return `token-test-${this.seq}`;
  }
}
