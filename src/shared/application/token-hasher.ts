/** Puerto criptográfico para resumir tokens opacos antes de persistirlos o consultarlos. */
export interface TokenHasher {
  hashear(token: string): string;
}
