/** Puerto de almacenamiento de archivos e imágenes (local, inline de demo o Supabase Storage). */
export interface FileStorage {
  guardarDataUrl(carpeta: string, dataUrl: string): Promise<string>;
  eliminar(ruta: string): Promise<void>;
}
