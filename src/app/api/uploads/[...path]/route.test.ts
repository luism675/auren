import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const getActor = vi.hoisted(() => vi.fn());
vi.mock("@/modules/identity", () => ({ getActor }));

const verificarAcceso = vi.hoisted(() => vi.fn());
vi.mock("@/modules/workorders", () => ({
  makeVerificarAccesoEvidencia: () => ({ ejecutar: verificarAcceso }),
}));

import { GET } from "./route";

const fetchMock = vi.fn<typeof fetch>();

function pedir(...segmentos: string[]): Promise<Response> {
  return GET(new Request("http://localhost/api/uploads"), {
    params: Promise.resolve({ path: segmentos }),
  });
}

beforeEach(() => {
  getActor.mockReset().mockResolvedValue(null);
  fetchMock.mockReset().mockImplementation(async () => new Response("imagen"));
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("STORAGE_DRIVER", "supabase");
  vi.stubEnv("SUPABASE_URL", "https://demo.supabase.co");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "clave");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("GET /api/uploads/[...path] con Supabase", () => {
  it("exige sesión en carpetas privadas y no consulta Supabase", async () => {
    expect((await pedir("evidencias", "a.png")).status).toBe(401);
    expect((await pedir("facturas", "a.png")).status).toBe(401);
    getActor.mockResolvedValue({ id: "t1", rol: "TECNICO" });
    expect((await pedir("facturas", "a.png")).status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sirve archivos privados sin caché compartida y con nosniff", async () => {
    getActor.mockResolvedValue({ id: "a1", rol: "ADMIN" });
    const res = await pedir("facturas", "a.png");

    expect(res.status).toBe(200);
    expect(await res.text()).toBe("imagen");
    expect(res.headers.get("Content-Type")).toBe("image/png");
    expect(res.headers.get("Cache-Control")).toBe("private, no-store");
    expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff");
  });

  it("sirve una evidencia solo si el actor tiene acceso a su orden", async () => {
    const tecnico = { id: "t1", rol: "TECNICO" };
    getActor.mockResolvedValue(tecnico);
    verificarAcceso.mockResolvedValueOnce(false);
    expect((await pedir("evidencias", "a.png")).status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();

    verificarAcceso.mockResolvedValueOnce(true);
    expect((await pedir("evidencias", "a.png")).status).toBe(200);
    expect(verificarAcceso).toHaveBeenLastCalledWith("/api/uploads/evidencias/a.png", tecnico);
  });

  it("sirve el logo sin sesión", async () => {
    const res = await pedir("logos", "l.png");
    expect(res.status).toBe(200);
    expect(getActor).not.toHaveBeenCalled();
  });

  it("responde 404 si no existe, la carpeta no está permitida o la ruta es peligrosa", async () => {
    fetchMock.mockImplementation(async () => new Response(null, { status: 404 }));
    expect((await pedir("logos", "l.png")).status).toBe(404);

    fetchMock.mockClear();
    expect((await pedir("otra", "a.png")).status).toBe(404);
    expect((await pedir("logos", "../facturas/a.png")).status).toBe(404);
    expect((await pedir("logos", "..", "facturas", "a.png")).status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
