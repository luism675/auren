import { createHash } from "node:crypto";
import type { TokenHasher } from "@/shared/application/token-hasher";

/** Implementación SHA-256 para tokens de sesión y de portal. */
export class Sha256TokenHasher implements TokenHasher {
  hashear(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }
}
