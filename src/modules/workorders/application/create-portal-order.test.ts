import { describe, expect, it } from "vitest";
import type { ServiciosQuery } from "@/modules/catalog";
import type { ClientesQuery } from "@/modules/customers";
import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import { NotFoundError } from "@/shared/domain/errors";
import { InMemoryOrdenRepository } from "../infrastructure/in-memory-work-order-repository";
import { CrearOrdenDesdePortalUseCase } from "./create-portal-order";

const clock: Clock = { ahora: () => new Date("2026-11-21T15:00:00.000Z") };
const ids: IdGenerator = { nuevo: () => "ord-portal-1" };

describe("CrearOrdenDesdePortalUseCase", () => {
  it("crea orden en estado POR_CONFIRMAR y valida pertenencia de sede", async () => {
    const repo = new InMemoryOrdenRepository();
    const clientes: ClientesQuery = {
      async obtenerResumen() {
        return null;
      },
      async existePorTelefono() {
        return false;
      },
      async obtenerSede(sedeId) {
        if (sedeId !== "sede-1") return null;
        return {
          cliente: {
            id: "cli-1",
            tipo: "PERSONA",
            nombre: "Camila",
            apellido: "Salazar",
            razonSocial: null,
            documento: null,
            telefono: "3146723309",
            correo: null,
            codigoReferido: "CAMI01",
            aceptaContacto: true,
            consentimientoEn: null,
            notas: null,
            createdAt: "2026-11-01T10:00:00.000Z",
            sedes: [],
          },
          sede: {
            id: "sede-1",
            nombre: "Casa",
            direccion: "Calle 38 Sur # 27-90",
            barrio: null,
            municipio: "Envigado",
            linkMaps: null,
            tipoLugar: null,
            areaM2: 100,
            contactoNombre: null,
            contactoTelefono: null,
            notas: null,
            activa: true,
          },
        };
      },
    };
    const servicios: ServiciosQuery = {
      async obtener(id) {
        if (id !== "srv-1") return null;
        return {
          id: "srv-1",
          nombre: "Fumigación residencial",
          descripcion: null,
          precioMinM2: 1500,
          precioMaxM2: 2500,
          frecuenciaRefuerzoDias: 90,
          activo: true,
        };
      },
      async listarActivos() {
        return [];
      },
    };

    const uc = new CrearOrdenDesdePortalUseCase(repo, { clientes, servicios }, ids, clock);
    const res = await uc.ejecutar({
      clienteId: "cli-1",
      sedeId: "sede-1",
      servicioId: "srv-1",
      fechaPreferida: "2026-11-25",
      notas: "En la tarde",
    });

    expect(res.ordenNumero).toBe(1001);
    const guardada = await repo.buscarPorId("ord-portal-1");
    expect(guardada?.estado).toBe("POR_CONFIRMAR");
    expect(guardada?.toRecord().observaciones).toContain("Solicitada desde el portal");
    expect(guardada?.toRecord().solicitadaPorCliente).toBe(true);

    await expect(
      uc.ejecutar({
        clienteId: "otro",
        sedeId: "sede-1",
        servicioId: "srv-1",
        fechaPreferida: null,
        notas: "",
      }),
    ).rejects.toThrow(NotFoundError);
  });
});
