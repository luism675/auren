import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import type { FileStorage } from "@/shared/application/file-storage";

const MAX_BYTES = 2 * 1024 * 1024;
const CARPETA_VALIDA = /^[a-z0-9_-]+$/i;
const DATA_URL_RE = /^data:(image\/(png|jpeg|jpg|webp|svg\+xml));base64,([A-Za-z0-9+/=\s]+)$/i;

const EXT_POR_SUBTIPO: Record<string, string> = {
  png: "png",
  jpeg: "jpg",
  jpg: "jpg",
  webp: "webp",
  "svg+xml": "svg",
};

export interface ParsedImageData {
  carpeta: string;
  mimeType: string;
  ext: string;
  buffer: Buffer;
}

export class StorageValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StorageValidationError";
  }
}

export function parseImageDataUrl(carpeta: string, dataUrl: string): ParsedImageData {
  const carpetaLimpia = carpeta.trim();
  if (!CARPETA_VALIDA.test(carpetaLimpia)) {
    throw new StorageValidationError("Carpeta de almacenamiento no válida");
  }

  const match = DATA_URL_RE.exec(dataUrl.trim());
  if (!match) {
    throw new StorageValidationError("Formato de imagen Data URL no válido");
  }

  const mimeType = match[1]!.toLowerCase();
  const subtipo = match[2]!.toLowerCase();
  const ext = EXT_POR_SUBTIPO[subtipo];
  const base64Limpio = match[3]!.replace(/\s+/g, "");
  if (!ext || !base64Limpio) {
    throw new StorageValidationError("Tipo de imagen no soportado");
  }

  const buffer = Buffer.from(base64Limpio, "base64");
  if (buffer.length === 0 || buffer.length > MAX_BYTES) {
    throw new StorageValidationError("La imagen excede el tamaño máximo permitido (2 MB)");
  }

  return { carpeta: carpetaLimpia, mimeType, ext, buffer };
}

/** Almacenamiento de archivos en disco local servido mediante `/api/uploads/`. */
export class LocalFileStorage implements FileStorage {
  private readonly baseDir: string;

  constructor(baseDir = process.env.LOCAL_STORAGE_DIR ?? "./.uploads") {
    this.baseDir = baseDir;
  }

  async guardarDataUrl(carpeta: string, dataUrl: string): Promise<string> {
    const { carpeta: dirName, ext, buffer } = parseImageDataUrl(carpeta, dataUrl);
    const resolvedBase = path.resolve(this.baseDir);
    const dirDestino = path.join(resolvedBase, dirName);
    await mkdir(dirDestino, { recursive: true });

    const filename = `${randomUUID()}.${ext}`;
    const target = path.join(dirDestino, filename);
    await writeFile(target, buffer);

    return `/api/uploads/${dirName}/${filename}`;
  }

  async eliminar(ruta: string): Promise<void> {
    if (!ruta.startsWith("/api/uploads/")) return;

    const relativo = ruta.slice("/api/uploads/".length);
    if (!relativo) return;

    const resolvedBase = path.resolve(this.baseDir);
    const target = path.resolve(resolvedBase, relativo);
    if (!target.startsWith(`${resolvedBase}${path.sep}`)) return;

    try {
      await unlink(target);
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code !== "ENOENT") throw error;
    }
  }
}
