import { randomBytes } from "node:crypto";
import type { CodigoReferidoGenerator } from "../domain/referral-code-generator";

/** Genera códigos cortos únicos de referido usando entropía criptográfica. */
export class CryptoCodigoReferidoGenerator implements CodigoReferidoGenerator {
  generar(nombre: string, existentes: Set<string>): string {
    const prefijo =
      nombre
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z]/g, "")
        .toUpperCase()
        .slice(0, 5) || "AUREN";

    let intento = "";
    do {
      const sufijo = randomBytes(2).toString("hex").toUpperCase();
      intento = `${prefijo}${sufijo}`;
    } while (existentes.has(intento));

    return intento;
  }
}
