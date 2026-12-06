export const SESSION_COOKIE_NAME = "auren_session";
export const NOMBRE_COOKIE_SESION = SESSION_COOKIE_NAME;

const BEARER_REGEX = /^Bearer\s+(.+)$/i;

/** Extrae el token de sesión desde Authorization: Bearer o, en su defecto, desde la cookie httpOnly. */
export function leerTokenSesion(req: Request): string | null {
  const authHeader = req.headers.get("authorization");
  if (authHeader) {
    const match = BEARER_REGEX.exec(authHeader.trim());
    const bearer = match?.[1]?.trim();
    if (bearer && bearer.length > 0) {
      return bearer;
    }
  }

  const cookieHeader = req.headers.get("cookie");
  if (!cookieHeader) return null;

  for (const parte of cookieHeader.split(";")) {
    const idx = parte.indexOf("=");
    if (idx <= 0) continue;

    const nombre = parte.slice(0, idx).trim();
    if (nombre !== SESSION_COOKIE_NAME) continue;

    const bruto = parte.slice(idx + 1).trim();
    if (!bruto) return null;

    try {
      const decodificado = decodeURIComponent(bruto).trim();
      return decodificado.length > 0 ? decodificado : null;
    } catch {
      return null;
    }
  }

  return null;
}

/** Indica si la petición proviene de la app móvil nativa mediante la cabecera X-Client-Type. */
export function esClienteMovil(req: Request): boolean {
  return req.headers.get("x-client-type")?.trim().toLowerCase() === "mobile";
}

/** Construye la cabecera Set-Cookie httpOnly para iniciar o renovar sesión. */
export function crearSetCookieSesion(token: string, expiraEn: Date): string {
  const maxAge = Math.max(0, Math.floor((expiraEn.getTime() - Date.now()) / 1000));
  const partes = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "HttpOnly",
    "Path=/",
    "SameSite=Lax",
    `Max-Age=${maxAge}`,
  ];

  if (process.env.NODE_ENV === "production") {
    partes.push("Secure");
  }

  return partes.join("; ");
}

/** Construye la cabecera Set-Cookie que elimina la cookie de sesión en el navegador. */
export function crearClearCookieSesion(): string {
  const partes = [
    `${SESSION_COOKIE_NAME}=`,
    "HttpOnly",
    "Path=/",
    "SameSite=Lax",
    "Max-Age=0",
  ];

  if (process.env.NODE_ENV === "production") {
    partes.push("Secure");
  }

  return partes.join("; ");
}
