/** Puerto de almacenamiento de archivos e imágenes (disco local o Supabase Storage). */
export interface FileStorage {
  /** Guarda la imagen y devuelve su ruta interna `/api/uploads/<carpeta>/<archivo>`. */
  guardarDataUrl(carpeta: string, dataUrl: string): Promise<string>;
  /** Lee el contenido por su ruta interna; `null` si la ruta no es válida o no existe. */
  leer(ruta: string): Promise<Uint8Array | null>;
  eliminar(ruta: string): Promise<void>;
}

/** Permiso temporal para que el navegador suba un archivo sin pasar por nuestro servidor. */
export interface SubidaDirecta {
  /** Ruta interna que se guarda al confirmar la subida. */
  ruta: string;
  /** URL firmada que recibe el archivo por PUT. */
  url: string;
}

/** Puerto de subidas directas al almacenamiento. */
export interface SubidaDirectaStorage {
  /** Devuelve `null` si el almacenamiento no admite subidas directas (disco local). */
  prepararSubida(carpeta: string, mimeType: string): Promise<SubidaDirecta | null>;
}
