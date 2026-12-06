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
});

const inputBase = {
  clienteId: "cli-1",
  sedeId: "sede-1",
  servicioId: "srv-1",
  tecnicoId: "tec-1",
  estadoInicial: "CONFIRMADA" as const,
  fechaProgramada: "2026-11-22T09:00",
  valorCotizado: 150000,
  descuentoValor: 0,
  cuponCodigo: "",
  metodoPagoAcordado: null,
  estadoPago: "PENDIENTE" as const,
  valorPagado: 0,
  observaciones: "Llamar antes",
};

describe("CrearOrden", () => {
  it("crea orden CONFIRMADA e hidrata cliente, sede, servicio y técnico", async () => {
    const repo = new InMemoryOrdenRepository();
    const uc = new CrearOrden(repo, depsBase(), ids, clock);

    const res = await uc.ejecutar(inputBase, { id: "asesor-1", rol: "ASESOR" });

    expect(res.estado).toBe("CONFIRMADA");
    expect(res.cliente.nombre).toBe("Camila Salazar");
    expect(res.tecnico?.nombre).toBe("Carlos Ramírez");
    expect(res.proximaVisita).not.toBeNull();
    expect(res.totalFinal).toBe(150000);
    expect(res.saldoPendiente).toBe(150000);
  });

  it("permite estado POR_CONFIRMAR incluso con fecha tentativa y exige fecha al confirmar", async () => {
    const uc = new CrearOrden(new InMemoryOrdenRepository(), depsBase(), ids, clock);

    const porConfirmar = await uc.ejecutar(
      { ...inputBase, estadoInicial: "POR_CONFIRMAR" },
      { id: "asesor-1", rol: "ASESOR" },
    );
    expect(porConfirmar.estado).toBe("POR_CONFIRMAR");
    expect(porConfirmar.fechaProgramada).not.toBeNull();

    await expect(
      uc.ejecutar(
        { ...inputBase, estadoInicial: "CONFIRMADA", fechaProgramada: "" },
        { id: "asesor-1", rol: "ASESOR" },
      ),
    ).rejects.toThrow(ValidationError);
  });

  it("aplica cupón/descuento y calcula pago parcial o completo", async () => {
    const uc = new CrearOrden(new InMemoryOrdenRepository(), depsBase(), ids, clock);

    const parcial = await uc.ejecutar(
      {
        ...inputBase,
        valorCotizado: 200000,
        descuentoValor: 20000,
        cuponCodigo: " fogata01 ",
        metodoPagoAcordado: "TRANSFERENCIA",
        estadoPago: "PARCIAL",
        valorPagado: 80000,
      },
      { id: "asesor-1", rol: "ASESOR" },
    );
    expect(parcial.cuponCodigo).toBe("FOGATA01");
    expect(parcial.totalFinal).toBe(180000);
    expect(parcial.valorPagado).toBe(80000);
    expect(parcial.saldoPendiente).toBe(100000);

    const pagado = await uc.ejecutar(
      {
        ...inputBase,
        valorCotizado: 150000,
        descuentoValor: 15000,
        metodoPagoAcordado: "EFECTIVO",
        estadoPago: "PAGADO",
        valorPagado: 0,
      },
      { id: "asesor-1", rol: "ASESOR" },
    );
    expect(pagado.totalFinal).toBe(135000);
    expect(pagado.valorPagado).toBe(135000);
    expect(pagado.saldoPendiente).toBe(0);

    await expect(
      uc.ejecutar(
        { ...inputBase, descuentoValor: 200000 },
        { id: "asesor-1", rol: "ASESOR" },
      ),
    ).rejects.toThrow(ValidationError);

    await expect(
      uc.ejecutar(
        { ...inputBase, estadoPago: "PARCIAL", metodoPagoAcordado: null, valorPagado: 50000 },
        { id: "asesor-1", rol: "ASESOR" },
      ),
    ).rejects.toThrow(ValidationError);

    await expect(
      uc.ejecutar(
        { ...inputBase, estadoPago: "PARCIAL", metodoPagoAcordado: "EFECTIVO", valorPagado: 150000 },
        { id: "asesor-1", rol: "ASESOR" },
      ),
    ).rejects.toThrow(ValidationError);
  });

  it("valida sede, servicio, técnico, fecha y rechaza TECNICO", async () => {
    const uc = new CrearOrden(new InMemoryOrdenRepository(), depsBase(), ids, clock);

    await expect(
      uc.ejecutar({ ...inputBase, tecnicoId: "" }, { id: "tec-1", rol: "TECNICO" }),
    ).rejects.toThrow(ForbiddenError);

    await expect(
      uc.ejecutar({ ...inputBase, clienteId: "otro-cli" }, { id: "asesor-1", rol: "ASESOR" }),
    ).rejects.toThrow(NotFoundError);

    await expect(
      uc.ejecutar({ ...inputBase, fechaProgramada: "fecha-mala" }, { id: "asesor-1", rol: "ASESOR" }),
    ).rejects.toThrow(ValidationError);
  });

  it("vincula ordenOrigenId cuando la orden origen existe y lanza 404 si no existe", async () => {
    const repo = new InMemoryOrdenRepository();
    let seq = 0;
    const seqIds: IdGenerator = { nuevo: () => `ord-${++seq}` };
    const uc = new CrearOrden(repo, depsBase(), seqIds, clock);

    const origen = await uc.ejecutar(inputBase, { id: "asesor-1", rol: "ASESOR" });
    const refuerzo = await uc.ejecutar(
      { ...inputBase, ordenOrigenId: origen.id },
      { id: "asesor-1", rol: "ASESOR" },
    );

    expect(refuerzo.ordenOrigenId).toBe(origen.id);
    const guardada = await repo.buscarPorId(refuerzo.id);
    expect(guardada?.ordenOrigenId).toBe(origen.id);

    await expect(
      uc.ejecutar(
        { ...inputBase, ordenOrigenId: "no-existe" },
        { id: "asesor-1", rol: "ASESOR" },
      ),
    ).rejects.toThrow(NotFoundError);
  });
});
