/** Puerto para generar tokens opacos aleatorios de alta entropía. */
export interface TokenGenerator {
  generar(): string;
}
