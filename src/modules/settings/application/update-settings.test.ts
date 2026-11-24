import { describe, expect, it } from "vitest";
import type { Clock } from "@/shared/application/clock";
import { ForbiddenError } from "@/shared/domain/errors";
import { InMemoryConfiguracionRepository } from "../infrastructure/in-memory-company-settings-repository";
import { ActualizarConfiguracion } from "./update-settings";

const clock: Clock = { ahora: () => new Date("2026-11-21T10:00:00.000Z") };

const dtoBase = {
  nombre: "Fumigaciones Valle S.A.S.",
  nit: "900111222-3",
  telefono: "310 555 0102",
  correo: "hola@valle.co",
  direccion: "Calle 10 # 20-30",
  colorPrimario: "#0f766e",
  textoCertificado: "Certificado emitido bajo responsabilidad de la empresa.",
  diasVigenciaPortal: 45,
  politicaDatosUrl: "https://valle.co/datos",
  correoHabeasData: "datos@valle.co",
  avisoTratamientoDatos: "Aviso Ley 1581",
};

describe("ActualizarConfiguracion", () => {
  it("normaliza teléfono, color a mayúsculas y actualiza Ley 1581 cuando es ADMIN", async () => {
    const uc = new ActualizarConfiguracion(new InMemoryConfiguracionRepository(), clock);

    const res = await uc.ejecutar(dtoBase, { id: "u-1", rol: "ADMIN" });
    expect(res.telefono).toBe("3105550102");
    expect(res.colorPrimario).toBe("#0F766E");
    expect(res.diasVigenciaPortal).toBe(45);
    expect(res.politicaDatosUrl).toBe("https://valle.co/datos");
    expect(res.updatedAt).toBe("2026-11-21T10:00:00.000Z");
  });

  it("impide editar a ASESOR o TECNICO", async () => {
    const uc = new ActualizarConfiguracion(new InMemoryConfiguracionRepository(), clock);

    await expect(uc.ejecutar(dtoBase, { id: "u-2", rol: "ASESOR" })).rejects.toThrow(
      ForbiddenError,
    );
    await expect(uc.ejecutar(dtoBase, { id: "u-3", rol: "TECNICO" })).rejects.toThrow(
      ForbiddenError,
    );
  });
});
