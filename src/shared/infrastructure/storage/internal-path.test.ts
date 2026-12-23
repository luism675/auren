import { afterEach, describe, expect, it, vi } from "vitest";
import { normalizarRutaArchivo, rutasGuardadas } from "./internal-path";

const INTERNA = "/api/uploads/evidencias/a.jpg";

describe("rutasGuardadas", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("con Supabase incluye la URL pública antigua, que vuelve a la misma ruta interna", () => {
    vi.stubEnv("STORAGE_DRIVER", "supabase");
    vi.stubEnv("SUPABASE_URL", "https://demo.supabase.co/");
    vi.stubEnv("SUPABASE_STORAGE_BUCKET", "fotos");

    const rutas = rutasGuardadas(INTERNA);
    expect(rutas).toEqual([
      INTERNA,
      "https://demo.supabase.co/storage/v1/object/public/fotos/evidencias/a.jpg",
    ]);
    expect(rutas.map(normalizarRutaArchivo)).toEqual([INTERNA, INTERNA]);
  });

  it("en disco local solo existe la ruta interna", () => {
    vi.stubEnv("STORAGE_DRIVER", "local");
    expect(rutasGuardadas(INTERNA)).toEqual([INTERNA]);
  });
});
