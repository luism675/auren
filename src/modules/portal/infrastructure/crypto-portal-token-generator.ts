import { randomBytes } from "node:crypto";
import type { PortalTokenGenerator } from "../domain/portal-ports";

/** Generador criptográfico de tokens opacos URL-safe para el portal del cliente. */
export class CryptoPortalTokenGenerator implements PortalTokenGenerator {
  generar(): string {
    return randomBytes(32).toString("base64url");
  }
}
