import { describe, expect, it } from "vitest";
import type { ServiciosQuery } from "@/modules/catalog";
import type { ClientesQuery } from "@/modules/customers";
import type { UsuariosQuery } from "@/modules/identity";
import { ForbiddenError, NotFoundError } from "@/shared/domain/errors";
import { OrdenServicio } from "../domain/work-order";
import { InMemoryOrdenRepository } from "../infrastructure/in-memory-work-order-repository";
import { ObtenerOrden } from "./get-order";

const ahora = new Date("2026-11-21T15:00:00.000Z");

const deps: {
  clientes: ClientesQuery;
  servicios: ServiciosQuery;
  usuarios: UsuariosQuery;
} = {
  clientes: {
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
  },
  servicios: {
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
  },
  usuarios: {
    async listarTecnicos() {
      return [];
    },
    async obtenerNombre(id) {
      return id === "tec-1" ? "Carlos Ramírez" : null;
    },
    async existeTecnicoActivo(id) {
      return id === "tec-1";
    },
  },
};

function crearOrdenDePrueba(overrides?: { id?: string; tecnicoId?: string | null; ordenOrigenId?: string | null }) {
  return OrdenServicio.crear({
    id: overrides?.id ?? "ord-1",
    numero: 1001,
    clienteId: "cli-1",
    sedeId: "sede-1",
    servicioId: "srv-1",
    tecnicoId: overrides?.tecnicoId !== undefined ? overrides.tecnicoId : "tec-1",
    fechaProgramada: ahora,
    valorCotizado: 150000,
    observaciones: "Ingreso por portería",
    frecuenciaRefuerzoDias: 90,
    ordenOrigenId: overrides?.ordenOrigenId ?? null,
    ahora,
  });
}

describe("ObtenerOrden", () => {
  it("permite a ADMIN y ASESOR obtener el detalle hidratado", async () => {
    const repo = new InMemoryOrdenRepository();
    await repo.guardar(crearOrdenDePrueba({ ordenOrigenId: "ord-0" }));
    const uc = new ObtenerOrden(repo, deps);

    const vistaAdmin = await uc.ejecutar("ord-1", { id: "admin-1", rol: "ADMIN" });
    expect(vistaAdmin.id).toBe("ord-1");
    expect(vistaAdmin.cliente.nombre).toBe("Camila Salazar");
    expect(vistaAdmin.ordenOrigenId).toBe("ord-0");

    const vistaAsesor = await uc.ejecutar("ord-1", { id: "asesor-1", rol: "ASESOR" });
    expect(vistaAsesor.numero).toBe(1001);
  });

  it("permite a TECNICO obtener una orden propia y bloquea órdenes ajenas", async () => {
    const repo = new InMemoryOrdenRepository();
    await repo.guardar(crearOrdenDePrueba({ id: "ord-propia", tecnicoId: "tec-1" }));
    await repo.guardar(crearOrdenDePrueba({ id: "ord-ajena", tecnicoId: "tec-2" }));
    const uc = new ObtenerOrden(repo, deps);

    const propia = await uc.ejecutar("ord-propia", { id: "tec-1", rol: "TECNICO" });
    expect(propia.id).toBe("ord-propia");

    await expect(
      uc.ejecutar("ord-ajena", { id: "tec-1", rol: "TECNICO" }),
    ).rejects.toThrow(ForbiddenError);
  });

  it("lanza NotFoundError si la orden no existe", async () => {
    const repo = new InMemoryOrdenRepository();
    const uc = new ObtenerOrden(repo, deps);

    await expect(
      uc.ejecutar("inexistente", { id: "admin-1", rol: "ADMIN" }),
    ).rejects.toThrow(NotFoundError);
  });
});
