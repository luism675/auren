import type { FileStorage } from "@/shared/application/file-storage";

/** Adaptador de demostración: conserva el Data URL en memoria sin escribir en disco. */
export class InlineFileStorage implements FileStorage {
  async guardarDataUrl(carpeta: string, dataUrl: string): Promise<string> {
    void carpeta;
    return dataUrl;
  }

  async eliminar(ruta: string): Promise<void> {
    void ruta;
  }
}
