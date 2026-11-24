import { randomBytes } from "node:crypto";
import type { TokenGenerator } from "../domain/token-generator";

/** Genera tokens opacos de 256 bits aptos para cookies de sesión. */
export class CryptoTokenGenerator implements TokenGenerator {
  generar(): string {
    return randomBytes(32).toString("base64url");
  }
}
