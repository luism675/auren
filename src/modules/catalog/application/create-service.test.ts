import { describe, expect, it } from "vitest";
import { crearServicioSchema } from "../contracts";
import { InMemoryServicioRepository } from "../infrastructure/in-memory-service-repository";
import { CrearServicio } from "./create-service";

const admin = { id: "u1", rol: "ADMIN" as const };
const asesor = { id: "u2", rol: "ASESOR" as const };
const ids = { nuevo: () => "id-fijo" };

const build = () => new CrearServicio(new InMemoryServicioRepository(), ids);
const dto = crearServicioSchema.parse({ nombre: "Fumigación general", precioBase: 120000 });

describe("CrearServicio", () => {
  it("crea el servicio y aplica los defaults", async () => {
    const creado = await build().ejecutar(dto, admin);
    expect(creado).toMatchObject({ id: "id-fijo", activo: true, requiereCertificado: true });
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
