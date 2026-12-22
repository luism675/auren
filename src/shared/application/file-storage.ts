/** Puerto de almacenamiento de archivos e imágenes (disco local o Supabase Storage). */
export interface FileStorage {
  /** Guarda la imagen y devuelve su ruta interna `/api/uploads/<carpeta>/<archivo>`. */
  guardarDataUrl(carpeta: string, dataUrl: string): Promise<string>;
  /** Lee el contenido por su ruta interna; `null` si la ruta no es válida o no existe. */
  leer(ruta: string): Promise<Uint8Array | null>;
  eliminar(ruta: string): Promise<void>;
}
