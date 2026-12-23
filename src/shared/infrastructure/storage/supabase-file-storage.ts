import { randomUUID } from "node:crypto";
import type {
  FileStorage,
  SubidaDirecta,
  SubidaDirectaStorage,
} from "@/shared/application/file-storage";
import { aRutaInterna, claveDesdeRuta, traducirUrlPublica } from "./internal-path";
import { extensionDeImagen, parseImageDataUrl } from "./local-file-storage";

export interface SupabaseStorageConfig {
  url: string;
  serviceRoleKey: string;
  bucket: string;
}

/** Adaptador de almacenamiento hacia Supabase Storage vía REST API con service role. */
export class SupabaseFileStorage implements FileStorage, SubidaDirectaStorage {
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
        ...this.credenciales(),
        "Content-Type": mimeType,
        "x-upsert": "true",
      },
      body: new Uint8Array(buffer),
    });

    if (!res.ok) {
      throw new Error(`Error al subir archivo a Supabase Storage (${res.status})`);
    }

    return aRutaInterna(key);
  }

  /** El tamaño y el tipo real los limita el bucket: la firma solo fija la ruta. */
  async prepararSubida(carpeta: string, mimeType: string): Promise<SubidaDirecta> {
    const key = `${carpeta}/${randomUUID()}.${extensionDeImagen(mimeType)}`;
    const res = await fetch(
      `${this.baseUrl}/storage/v1/object/upload/sign/${this.bucket}/${key}`,
      { method: "POST", headers: this.credenciales() },
    );
    if (!res.ok) {
      throw new Error(`Error al preparar la subida en Supabase Storage (${res.status})`);
    }
    const { url } = (await res.json()) as { url: string };
    return { ruta: aRutaInterna(key), url: `${this.baseUrl}/storage/v1${url}` };
  }

  async leer(ruta: string): Promise<Uint8Array | null> {
    const clave = this.claveDe(ruta);
    if (!clave) return null;

    const res = await fetch(
      `${this.baseUrl}/storage/v1/object/authenticated/${this.bucket}/${clave}`,
      { headers: this.credenciales(), cache: "no-store" },
    );
    if (res.ok) return new Uint8Array(await res.arrayBuffer());
    if (await esObjetoInexistente(res)) return null;
    throw new Error(`Error al leer archivo de Supabase Storage (${res.status})`);
  }

  async eliminar(ruta: string): Promise<void> {
    const clave = this.claveDe(ruta);
    if (!clave) return;

    const res = await fetch(`${this.baseUrl}/storage/v1/object/${this.bucket}/${clave}`, {
      method: "DELETE",
      headers: this.credenciales(),
    });

    if (!res.ok && !(await esObjetoInexistente(res))) {
      throw new Error(`Error al eliminar archivo de Supabase Storage (${res.status})`);
    }
  }

  /** Acepta la ruta interna y la URL pública antigua del mismo bucket. */
  private claveDe(ruta: string): string | null {
    return claveDesdeRuta(traducirUrlPublica(ruta, this.baseUrl, this.bucket));
  }

  private credenciales(): Record<string, string> {
    return { Authorization: `Bearer ${this.serviceRoleKey}`, apikey: this.serviceRoleKey };
  }
}

/** Supabase puede responder HTTP 400 con `statusCode: "404"` cuando el objeto no existe. */
async function esObjetoInexistente(res: Response): Promise<boolean> {
  if (res.status !== 400 && res.status !== 404) return false;
  const cuerpo = (await res.json().catch(() => null)) as {
    statusCode?: string | number;
    message?: string;
  } | null;
  // Un bucket inexistente es un error de configuración, no un archivo faltante.
  if (/bucket/i.test(cuerpo?.message ?? "")) return false;
  return res.status === 404 || String(cuerpo?.statusCode) === "404";
}
