import { describe, expect, it } from "vitest";
import type { Clock } from "@/shared/application/clock";
import type { FileStorage } from "@/shared/application/file-storage";
import { ForbiddenError } from "@/shared/domain/errors";
import { InMemoryConfiguracionRepository } from "../infrastructure/in-memory-company-settings-repository";
import { SubirLogo } from "./upload-logo";

const clock: Clock = { ahora: () => new Date("2026-11-21T10:00:00.000Z") };

describe("SubirLogo", () => {
  it("guarda el logo usando FileStorage y permite eliminarlo al enviar vacío", async () => {
    const eliminados: string[] = [];
    const storage: FileStorage = {
      async guardarDataUrl(carpeta, dataUrl) {
        return `stored://${carpeta}/${dataUrl.length}`;
      },
      async leer() {
        return null;
      },
      async eliminar(ruta) {
        eliminados.push(ruta);
      },
    };

    const uc = new SubirLogo(new InMemoryConfiguracionRepository(), storage, clock);

    const conLogo = await uc.ejecutar("data:image/png;base64,AAAA", { id: "u-1", rol: "ADMIN" });
    expect(conLogo.logoRuta).toBe("stored://logos/26");

    const sinLogo = await uc.ejecutar("", { id: "u-1", rol: "ADMIN" });
    expect(sinLogo.logoRuta).toBeNull();
    expect(eliminados).toEqual(["stored://logos/26"]);
  });

  it("rechaza usuarios no administradores", async () => {
    const storage: FileStorage = {
      async guardarDataUrl(_c, d) {
        return d;
      },
      async leer() {
        return null;
      },
      async eliminar() {},
    };
    const uc = new SubirLogo(new InMemoryConfiguracionRepository(), storage, clock);

    await expect(
      uc.ejecutar("data:image/png;base64,AAAA", { id: "u-2", rol: "ASESOR" }),
    ).rejects.toThrow(ForbiddenError);
  });
});
