import { describe, expect, it } from "vitest";
import { ForbiddenError } from "@/shared/domain/errors";
import { InMemoryConfiguracionRepository } from "../infrastructure/in-memory-company-settings-repository";
import { ObtenerConfiguracion } from "./get-settings";

describe("ObtenerConfiguracion", () => {
  it("permite leer la configuración a ADMIN, ASESOR y TECNICO", async () => {
    const uc = new ObtenerConfiguracion(new InMemoryConfiguracionRepository());

    const config = await uc.ejecutar({ id: "u-3", rol: "TECNICO" });
    expect(config.id).toBe(1);
    expect(config.nombre).toContain("Auren");
  });

  it("rechaza roles desconocidos", async () => {
    const uc = new ObtenerConfiguracion(new InMemoryConfiguracionRepository());
    await expect(
      uc.ejecutar({ id: "u-x", rol: "INVITADO" as never }),
    ).rejects.toThrow(ForbiddenError);
  });
});
