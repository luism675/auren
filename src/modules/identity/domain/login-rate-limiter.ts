/** Puerto para limitar intentos fallidos de inicio de sesión por clave (correo + IP). */
export interface LoginRateLimiter {
  verificar(
    clave: string,
    ahora: Date,
  ): Promise<{ permitido: boolean; reintentarEnSegundos: number }>;
  registrarFallo(clave: string, ahora: Date): Promise<void>;
  limpiar(clave: string): Promise<void>;
}
