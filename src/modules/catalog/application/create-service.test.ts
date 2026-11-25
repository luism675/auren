import { describe, expect, it } from "vitest";
import { crearServicioSchema } from "../contracts";
import { InMemoryServicioRepository } from "../infrastructure/in-memory-service-repository";
import { CrearServicio } from "./create-service";

const admin = { id: "u1", rol: "ADMIN" as const };
const asesor = { id: "u2", rol: "ASESOR" as const };
const ids = { nuevo: () => "id-fijo" };

const build = () => new CrearServicio(new InMemoryServicioRepository(), ids);
const dto = crearServicioSchema.parse({
  nombre: "Fumigación general",
  precioMinM2: 1500,
  precioMaxM2: 2500,
});

describe("CrearServicio", () => {
  it("crea el servicio y aplica los defaults", async () => {
    const creado = await build().ejecutar(dto, admin);
    expect(creado).toMatchObject({
      id: "id-fijo",
      precioMinM2: 1500,
      precioMaxM2: 2500,
      activo: true,
      requiereCertificado: true,
    });
  });

  it("permite definir solo un límite o dejar ambos en null", async () => {
    const uc = build();
    const soloMin = await uc.ejecutar(
      crearServicioSchema.parse({ nombre: "Solo mínimo", precioMinM2: 1800 }),
      admin,
    );
    const porCotizar = await uc.ejecutar(
      crearServicioSchema.parse({ nombre: "Por cotizar" }),
      admin,
    );

    expect(soloMin.precioMinM2).toBe(1800);
    expect(soloMin.precioMaxM2).toBeNull();
    expect(porCotizar.precioMinM2).toBeNull();
    expect(porCotizar.precioMaxM2).toBeNull();
  });

  it("rechaza rango inválido cuando máximo es menor al mínimo", async () => {
    const resultado = crearServicioSchema.safeParse({
      nombre: "Rango inválido",
      precioMinM2: 3000,
      precioMaxM2: 2000,
    });
    expect(resultado.success).toBe(false);

    await expect(
      build().ejecutar(
        { ...dto, nombre: "Rango inválido dominio", precioMinM2: 3000, precioMaxM2: 2000 },
        admin,
      ),
    ).rejects.toMatchObject({ code: "VALIDATION" });
  });

  it("rechaza nombres repetidos sin importar mayúsculas", async () => {
    const uc = build();
    await uc.ejecutar(dto, admin);
    await expect(
      uc.ejecutar({ ...dto, nombre: "fumigación general" }, admin),
    ).rejects.toMatchObject({ code: "CONFLICT" });
  });

  it("solo un administrador puede crear", async () => {
    await expect(build().ejecutar(dto, asesor)).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
});
