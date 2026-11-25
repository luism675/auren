import { describe, expect, it } from "vitest";
import { Servicio } from "../domain/service";
import { InMemoryServicioRepository } from "../infrastructure/in-memory-service-repository";
import { ListarServicios } from "./list-services";

describe("ListarServicios", () => {
  it("filtra por estado, certificado y búsqueda textual", async () => {
    const repo = new InMemoryServicioRepository();
    await repo.guardar(
      Servicio.crear({
        id: "s-1",
        nombre: "Fumigación residencial",
        descripcion: "Hogar",
        precioMinM2: 1500,
        precioMaxM2: 2500,
        frecuenciaRefuerzoDias: 90,
        requiereCertificado: true,
      }),
    );
    const inactivo = Servicio.crear({
      id: "s-2",
      nombre: "Inspección diagnóstica",
      descripcion: null,
      precioMinM2: null,
      precioMaxM2: null,
      frecuenciaRefuerzoDias: null,
      requiereCertificado: false,
    });
    inactivo.desactivar();
    await repo.guardar(inactivo);

    const uc = new ListarServicios(repo);
    const activos = await uc.ejecutar({ estado: "ACTIVOS" }, { id: "u2", rol: "ASESOR" });
    expect(activos).toHaveLength(1);
    expect(activos[0]?.id).toBe("s-1");

    const todos = await uc.ejecutar({ q: "diagnóstica" }, { id: "u3", rol: "TECNICO" });
    expect(todos).toHaveLength(1);
    expect(todos[0]?.id).toBe("s-2");
  });
});
