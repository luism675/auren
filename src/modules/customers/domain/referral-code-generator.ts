/** Puerto para generar códigos únicos de referido por cliente. */
export interface CodigoReferidoGenerator {
  generar(nombre: string, existentes: Set<string>): string;
}
