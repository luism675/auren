/** Ejecuta un trabajo de forma atómica: si falla, no se guarda nada de lo escrito dentro. */
export interface TransactionRunner {
  ejecutar<T>(trabajo: () => Promise<T>): Promise<T>;
}
