import { describe, expect, it } from "vitest";
import type { ServiciosQuery } from "@/modules/catalog";
import type { ClientesQuery } from "@/modules/customers";
import type { UsuariosQuery } from "@/modules/identity";
import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import { ForbiddenError, NotFoundError, ValidationError } from "@/shared/domain/errors";
import { InMemoryOrdenRepository } from "../infrastructure/in-memory-work-order-repository";
import { CrearOrden } from "./create-order";

const clock: Clock = { ahora: () => new Date("2026-11-21T15:00:00.000Z") };
const ids: IdGenerator = { nuevo: () => "ord-1" };

const depsBase = (): {
  clientes: ClientesQuery;
  servicios: ServiciosQuery;
  usuarios: UsuariosQuery;
} => ({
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
        precioBase: 120000,
        frecuenciaRefuerzoDias: 90,
        requiereCertificado: true,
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
});

describe("CrearOrden", () => {
  it("crea orden PROGRAMADO e hidrata cliente, sede, servicio y técnico", async () => {
    const repo = new InMemoryOrdenRepository();
    const uc = new CrearOrden(repo, depsBase(), ids, clock);

    const res = await uc.ejecutar(
      {
        clienteId: "cli-1",
        sedeId: "sede-1",
        servicioId: "srv-1",
        tecnicoId: "tec-1",
        fechaProgramada: "2026-11-22T09:00",
        valorCotizado: 150000,
        observaciones: "Llamar antes",
      },
      { id: "asesor-1", rol: "ASESOR" },
    );

    expect(res.estado).toBe("PROGRAMADO");
    expect(res.cliente.nombre).toBe("Camila Salazar");
    expect(res.tecnico?.nombre).toBe("Carlos Ramírez");
    expect(res.proximaVisita).not.toBeNull();
  });

  it("valida sede, servicio, técnico, fecha y rechaza TECNICO", async () => {
    const repo = new InMemoryOrdenRepository();
    const uc = new CrearOrden(repo, depsBase(), ids, clock);

    await expect(
      uc.ejecutar(
        {
          clienteId: "cli-1",
          sedeId: "sede-1",
          servicioId: "srv-1",
          tecnicoId: "",
          fechaProgramada: "",
          valorCotizado: null,
          observaciones: "",
        },
        { id: "tec-1", rol: "TECNICO" },
      ),
    ).rejects.toThrow(ForbiddenError);

    await expect(
      uc.ejecutar(
        {
          clienteId: "otro-cli",
          sedeId: "sede-1",
          servicioId: "srv-1",
          tecnicoId: "",
          fechaProgramada: "",
          valorCotizado: null,
          observaciones: "",
        },
        { id: "asesor-1", rol: "ASESOR" },
      ),
    ).rejects.toThrow(NotFoundError);

    await expect(
      uc.ejecutar(
        {
          clienteId: "cli-1",
          sedeId: "sede-1",
          servicioId: "srv-1",
          tecnicoId: "",
          fechaProgramada: "fecha-mala",
          valorCotizado: null,
          observaciones: "",
        },
        { id: "asesor-1", rol: "ASESOR" },
      ),
    ).rejects.toThrow(ValidationError);
  });
});
