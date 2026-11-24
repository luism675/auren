import type { CodigoReferidoGenerator } from "../domain/referral-code-generator";

/** Generador determinista de códigos de referido para tests. */
export class InMemoryCodigoReferidoGenerator implements CodigoReferidoGenerator {
  private seq = 0;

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
      this.seq += 1;
      intento = `${prefijo}${String(this.seq).padStart(2, "0")}`;
    } while (existentes.has(intento));

    return intento;
  }
}
