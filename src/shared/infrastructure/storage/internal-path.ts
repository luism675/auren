const PREFIJO_INTERNO = "/api/uploads/";
/** Exactamente `<carpeta>/<archivo>`, sin segmentos ocultos ni `..`. */
const CLAVE_VALIDA = /^[a-z0-9_-]+\/[a-z0-9_-][a-z0-9._-]*$/i;

export const BUCKET_POR_DEFECTO = "evidencias";

/** Arma la ruta interna que se guarda en la BD, igual para todos los adaptadores. */
export function aRutaInterna(clave: string): string {
  return `${PREFIJO_INTERNO}${clave}`;
}

/** Extrae `<carpeta>/<archivo>` de una ruta interna; `null` si no es una ruta segura. */
export function claveDesdeRuta(ruta: string): string | null {
  if (!ruta.startsWith(PREFIJO_INTERNO)) return null;
  const clave = ruta.slice(PREFIJO_INTERNO.length);
  return CLAVE_VALIDA.test(clave) ? clave : null;
}

function prefijoPublico(supabaseUrl: string, bucket: string): string {
  return `${supabaseUrl.replace(/\/+$/, "")}/storage/v1/object/public/${bucket}/`;
}

/** Bucket configurado, o `null` si los archivos no están en Supabase. */
function supabaseActivo(): { url: string; bucket: string } | null {
  const url = process.env.SUPABASE_URL?.trim();
  if (process.env.STORAGE_DRIVER?.trim().toLowerCase() !== "supabase" || !url) return null;
  return { url, bucket: process.env.SUPABASE_STORAGE_BUCKET?.trim() || BUCKET_POR_DEFECTO };
}

/** Traduce una URL pública antigua del bucket a ruta interna; cualquier otra ruta queda igual. */
export function traducirUrlPublica(ruta: string, supabaseUrl: string, bucket: string): string {
  const prefijo = prefijoPublico(supabaseUrl, bucket);
  if (!ruta.startsWith(prefijo)) return ruta;
  const interna = aRutaInterna(ruta.slice(prefijo.length));
  return claveDesdeRuta(interna) ? interna : ruta;
}

/**
 * Normaliza una ruta leída de la BD. Las filas creadas cuando el bucket era público guardan
 * la URL completa de Supabase; los repositorios la pasan por aquí al armar la entidad.
 */
export function normalizarRutaArchivo(ruta: string): string {
  const supabase = supabaseActivo();
  return supabase ? traducirUrlPublica(ruta, supabase.url, supabase.bucket) : ruta;
}

/** Formas en que la BD puede guardar una ruta interna: tal cual o como URL pública antigua. */
export function rutasGuardadas(ruta: string): string[] {
  const clave = claveDesdeRuta(ruta);
  const supabase = supabaseActivo();
  return clave && supabase
    ? [ruta, prefijoPublico(supabase.url, supabase.bucket) + clave]
    : [ruta];
}
