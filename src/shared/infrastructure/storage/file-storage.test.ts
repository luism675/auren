import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeFileStorage } from "./file-storage-factory";
import { normalizarRutaArchivo } from "./internal-path";
import { LocalFileStorage } from "./local-file-storage";
import { SupabaseFileStorage } from "./supabase-file-storage";

const URL_BASE = "https://demo.supabase.co";
const PNG = `data:image/png;base64,${Buffer.from("contenido").toString("base64")}`;
const PUBLICA = `${URL_BASE}/storage/v1/object/public/evidencias/facturas/f1.png`;
const RUTAS_PELIGROSAS = [
  "/api/uploads/../secreto.png",
  "/api/uploads/facturas/../../secreto.png",
  "/api/uploads/facturas/..",
  "/api/uploads/facturas/%2e%2e%2fsecreto.png",
  "/etc/passwd",
  `${URL_BASE}/storage/v1/object/public/evidencias/../otro/f1.png`,
  "https://otro.example/storage/v1/object/public/evidencias/facturas/f1.png",
];

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("SupabaseFileStorage", () => {
  const storage = new SupabaseFileStorage({
    url: `${URL_BASE}/`,
    serviceRoleKey: "clave",
    bucket: "evidencias",
  });

  it("sube el archivo y devuelve la ruta interna", async () => {
    fetchMock.mockResolvedValue(new Response("{}"));
    const ruta = await storage.guardarDataUrl("facturas", PNG);

    expect(ruta).toMatch(/^\/api\/uploads\/facturas\/[0-9a-f-]{36}\.png$/);
    const clave = ruta.slice("/api/uploads/".length);
    expect(fetchMock.mock.calls[0]![0]).toBe(
      `${URL_BASE}/storage/v1/object/evidencias/${clave}`,
    );
  });

  it("lee por el endpoint autenticado", async () => {
    fetchMock.mockResolvedValue(new Response("contenido"));
    const contenido = await storage.leer("/api/uploads/facturas/f1.png");

    expect(Buffer.from(contenido!).toString()).toBe("contenido");
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe(`${URL_BASE}/storage/v1/object/authenticated/evidencias/facturas/f1.png`);
    expect(init?.headers).toMatchObject({ Authorization: "Bearer clave" });
  });

  it("devuelve null si no existe y lanza ante otros errores", async () => {
    const ruta = "/api/uploads/facturas/f1.png";
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 404 }));
    expect(await storage.leer(ruta)).toBeNull();

    fetchMock.mockResolvedValueOnce(
      Response.json({ statusCode: "404", message: "Object not found" }, { status: 400 }),
    );
    expect(await storage.leer(ruta)).toBeNull();

    fetchMock.mockResolvedValueOnce(
      Response.json({ statusCode: "404", message: "Bucket not found" }, { status: 400 }),
    );
    await expect(storage.leer(ruta)).rejects.toThrow("400");

    fetchMock.mockResolvedValueOnce(new Response(null, { status: 403 }));
    await expect(storage.leer(ruta)).rejects.toThrow("403");
  });

  it("elimina con la ruta interna y con la URL pública antigua", async () => {
    for (const ruta of ["/api/uploads/facturas/f1.png", PUBLICA]) {
      fetchMock.mockResolvedValueOnce(new Response("{}"));
      await storage.eliminar(ruta);
      expect(fetchMock).toHaveBeenLastCalledWith(
        `${URL_BASE}/storage/v1/object/evidencias/facturas/f1.png`,
        expect.objectContaining({ method: "DELETE" }),
      );
    }
  });

  it("ignora rutas peligrosas o ajenas sin llamar a Supabase", async () => {
    for (const ruta of RUTAS_PELIGROSAS) {
      expect(await storage.leer(ruta)).toBeNull();
      await storage.eliminar(ruta);
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("LocalFileStorage", () => {
  let raiz: string;

  beforeEach(async () => {
    raiz = await mkdtemp(path.join(tmpdir(), "uploads-"));
    await writeFile(path.join(raiz, "secreto.png"), "secreto");
  });

  afterEach(() => rm(raiz, { recursive: true, force: true }));

  it("guarda, lee y elimina con la misma forma de ruta", async () => {
    const storage = new LocalFileStorage(path.join(raiz, "base"));
    const ruta = await storage.guardarDataUrl("facturas", PNG);

    expect(ruta).toMatch(/^\/api\/uploads\/facturas\/[0-9a-f-]{36}\.png$/);
    expect(Buffer.from((await storage.leer(ruta))!).toString()).toBe("contenido");
    await storage.eliminar(ruta);
    expect(await storage.leer(ruta)).toBeNull();
  });

  it("no sale del directorio base", async () => {
    const storage = new LocalFileStorage(path.join(raiz, "base"));
    for (const ruta of RUTAS_PELIGROSAS) {
      await storage.eliminar(ruta);
      expect(await storage.leer(ruta)).toBeNull();
    }
    const externo = new LocalFileStorage(path.dirname(raiz));
    expect(await externo.leer(`/api/uploads/${path.basename(raiz)}/secreto.png`)).not.toBeNull();
  });
});

describe("configuración", () => {
  function configurar(driver: string, url = "", clave = ""): void {
    vi.stubEnv("STORAGE_DRIVER", driver);
    vi.stubEnv("SUPABASE_URL", url);
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", clave);
    vi.stubEnv("SUPABASE_STORAGE_BUCKET", "");
  }

  it("elige el adaptador según STORAGE_DRIVER", () => {
    configurar("");
    expect(makeFileStorage()).toBeInstanceOf(LocalFileStorage);
    configurar("local");
    expect(makeFileStorage()).toBeInstanceOf(LocalFileStorage);
    configurar("supabase", URL_BASE, "clave");
    expect(makeFileStorage()).toBeInstanceOf(SupabaseFileStorage);
  });

  it("falla nombrando las variables que faltan, sin exponer valores", () => {
    configurar("supabase");
    expect(() => makeFileStorage()).toThrow(/: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY$/);
    configurar("supabase", URL_BASE);
    expect(() => makeFileStorage()).toThrow(/: SUPABASE_SERVICE_ROLE_KEY$/);
    configurar("supabase", "", "clave-secreta");
    expect(() => makeFileStorage()).toThrow(/: SUPABASE_URL$/);
    configurar("s3");
    expect(() => makeFileStorage()).toThrow("STORAGE_DRIVER");
  });

  it("traduce solo las URL públicas antiguas del bucket propio", () => {
    configurar("supabase", URL_BASE, "clave");
    expect(normalizarRutaArchivo(PUBLICA)).toBe("/api/uploads/facturas/f1.png");
    for (const ruta of ["/api/uploads/logos/l.png", "https://otro.example/f.png", PNG]) {
      expect(normalizarRutaArchivo(ruta)).toBe(ruta);
    }
    configurar("local", URL_BASE);
    expect(normalizarRutaArchivo(PUBLICA)).toBe(PUBLICA);
  });
});

describe("subida directa", () => {
  it("Supabase firma una ruta propia y el disco local no la admite", async () => {
    const fetchMock = vi.fn(async (url: string | URL | Request) => {
      const ruta = String(url).split("/storage/v1")[1];
      return Response.json({ url: `${ruta}?token=abc` });
    });
    vi.stubGlobal("fetch", fetchMock);
    try {
      const supabase = new SupabaseFileStorage({
        url: "https://x.supabase.co",
        serviceRoleKey: "clave",
        bucket: "evidencias",
      });
      const { ruta, url } = await supabase.prepararSubida("facturas", "image/jpeg");
      expect(ruta).toMatch(/^\/api\/uploads\/facturas\/[0-9a-f-]+\.jpg$/);
      const clave = ruta.replace("/api/uploads/", "");
      expect(url).toBe(
        `https://x.supabase.co/storage/v1/object/upload/sign/evidencias/${clave}?token=abc`,
      );
      expect(url).not.toContain("clave");
    } finally {
      vi.unstubAllGlobals();
    }
    expect(await new LocalFileStorage().prepararSubida()).toBeNull();
  });
});
