import { randomUUID } from "node:crypto";
import type { FileStorage } from "@/shared/application/file-storage";
import { parseImageDataUrl } from "./local-file-storage";

export interface SupabaseStorageConfig {
  url: string;
  serviceRoleKey: string;
  bucket: string;
}

/** Adaptador de almacenamiento hacia Supabase Storage vía REST API con service role. */
export class SupabaseFileStorage implements FileStorage {
  private readonly baseUrl: string;
  private readonly serviceRoleKey: string;
  private readonly bucket: string;

  constructor(config: SupabaseStorageConfig) {
    this.baseUrl = config.url.replace(/\/+$/, "");
    this.serviceRoleKey = config.serviceRoleKey;
    this.bucket = config.bucket.replace(/^\/+|\/+$/g, "");
  }

  async guardarDataUrl(carpeta: string, dataUrl: string): Promise<string> {
    const { carpeta: dirName, mimeType, ext, buffer } = parseImageDataUrl(carpeta, dataUrl);
    const key = `${dirName}/${randomUUID()}.${ext}`;
    const endpoint = `${this.baseUrl}/storage/v1/object/${this.bucket}/${key}`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.serviceRoleKey}`,
        apikey: this.serviceRoleKey,
        "Content-Type": mimeType,
        "x-upsert": "true",
      },
      body: new Uint8Array(buffer),
    });

    if (!res.ok) {
      throw new Error(`Error al subir archivo a Supabase Storage (${res.status})`);
    }

    return `${this.baseUrl}/storage/v1/object/public/${this.bucket}/${key}`;
  }

  async eliminar(ruta: string): Promise<void> {
    const publicPrefix = `${this.baseUrl}/storage/v1/object/public/${this.bucket}/`;
    if (!ruta.startsWith(publicPrefix)) return;

    const key = ruta.slice(publicPrefix.length);
    if (!key) return;

    const endpoint = `${this.baseUrl}/storage/v1/object/${this.bucket}/${key}`;
    const res = await fetch(endpoint, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${this.serviceRoleKey}`,
        apikey: this.serviceRoleKey,
      },
    });

    if (!res.ok && res.status !== 404) {
      throw new Error(`Error al eliminar archivo de Supabase Storage (${res.status})`);
    }
  }
}
