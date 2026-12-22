import { beforeEach, describe, expect, it, vi } from "vitest";
import { INACTIVIDAD_MAX_MS } from "@/modules/identity";
import { LIMITES_SESION } from "../domain/activity-session";
import { patronSinTildes } from "@/shared/infrastructure/prisma/search-sql";

const { findManySesionesMock, queryRawMock } = vi.hoisted(() => ({
  findManySesionesMock: vi.fn(),
  queryRawMock: vi.fn(),
}));

vi.mock("@/shared/infrastructure/prisma/client", () => ({
  prisma: {
    sesionAuth: {
      findMany: findManySesionesMock,
    },
    $queryRaw: queryRawMock,
  },
}));

const { PrismaLogAuditoriaRepository, PrismaSesionActividadRepository } =
  await import("./prisma-audit-repository");

const BASE_USUARIO = {
  id: 1,
  publicId: "usr-1",
  nombre: "Carolina",
  apellido: "Mejía",
  email: "carolina@auren.co",
  rol: "ADMIN" as const,
};

const AHORA = new Date("2026-12-03T12:00:00.000Z");
const RANGO = { skip: 0, take: 25 };

/** Simula las filas de la página y los conteos de acciones; el id interno sigue el orden dado. */
async function listar(filas: ({ publicId: string } & Record<string, unknown>)[]) {
  const conIds = filas.map((fila, i) => ({ ...fila, id: i + 1 }));
  queryRawMock
    .mockResolvedValueOnce(conIds.map(({ id }) => ({ id, total: 80 })))
    .mockResolvedValueOnce(conIds.map(({ id }) => ({ id, acciones: id * 10 })));
  // Prisma no garantiza el orden de `id in (...)`.
  findManySesionesMock.mockResolvedValue([...conIds].reverse());
  return new PrismaSesionActividadRepository().listarPagina({}, RANGO, AHORA);
}

describe("PrismaSesionActividadRepository", () => {
  beforeEach(() => {
    findManySesionesMock.mockReset();
    queryRawMock.mockReset();
  });

  it("lee ip, dispositivo combinado con ultimaRuta y salidaEn null en sesión activa", async () => {
    const { items } = await listar([
      {
        publicId: "ses-activa",
        createdAt: new Date("2026-12-03T11:30:00.000Z"),
        ultimaActividadEn: new Date("2026-12-03T11:55:00.000Z"),
        expiraEn: new Date("2026-12-03T18:00:00.000Z"),
        revocada: false,
        cerradaEn: null,
        ip: " 181.53.112.48 ",
        dispositivo: "Chrome · Windows 11",
        ultimaRuta: "/ordenes",
        usuario: BASE_USUARIO,
      },
    ]);

    const [sesion] = items;
    const dto = sesion?.toDto();

    expect(dto).toMatchObject({
      id: "ses-activa",
      activa: true,
      salidaEn: null,
      ip: "181.53.112.48",
      dispositivo: "Chrome · Windows 11 · /ordenes",
    });
  });

  it("usa cerradaEn real cuando existe en sesiones revocadas, inactivas o expiradas y respeta fallbacks", async () => {
    const ahora = AHORA;
    const haceMasDeInactividad = new Date(ahora.getTime() - INACTIVIDAD_MAX_MS - 60_000);

    const { items } = await listar([
      {
        publicId: "ses-revocada-cerrada",
        createdAt: new Date("2026-12-03T10:00:00.000Z"),
        ultimaActividadEn: new Date("2026-12-03T10:20:00.000Z"),
        expiraEn: new Date("2026-12-03T18:00:00.000Z"),
        revocada: true,
        cerradaEn: new Date("2026-12-03T10:30:00.000Z"),
        ip: null,
        dispositivo: null,
        ultimaRuta: "/clientes",
        usuario: BASE_USUARIO,
      },
      {
        publicId: "ses-revocada-sin-cerrada",
        createdAt: new Date("2026-12-03T09:00:00.000Z"),
        ultimaActividadEn: new Date("2026-12-03T09:15:00.000Z"),
        expiraEn: new Date("2026-12-03T18:00:00.000Z"),
        revocada: true,
        cerradaEn: null,
        ip: "  ",
        dispositivo: "Safari · macOS",
        ultimaRuta: null,
        usuario: BASE_USUARIO,
      },
      {
        publicId: "ses-inactiva-cerrada",
        createdAt: new Date(haceMasDeInactividad.getTime() - 600_000),
        ultimaActividadEn: haceMasDeInactividad,
        expiraEn: new Date("2026-12-03T18:00:00.000Z"),
        revocada: false,
        cerradaEn: new Date(haceMasDeInactividad.getTime() + 30_000),
        ip: "190.10.10.1",
        dispositivo: null,
        ultimaRuta: null,
        usuario: BASE_USUARIO,
      },
      {
        publicId: "ses-expirada-sin-cerrada",
        createdAt: new Date("2026-12-03T11:00:00.000Z"),
        ultimaActividadEn: new Date("2026-12-03T11:55:00.000Z"),
        expiraEn: new Date("2026-12-03T11:58:00.000Z"),
        revocada: false,
        cerradaEn: null,
        ip: "190.10.10.2",
        dispositivo: "Edge",
        ultimaRuta: "/panel",
        usuario: BASE_USUARIO,
      },
      {
        publicId: "ses-expirada-cerrada",
        createdAt: new Date("2026-12-03T11:05:00.000Z"),
        ultimaActividadEn: new Date("2026-12-03T11:55:00.000Z"),
        expiraEn: new Date("2026-12-03T11:59:00.000Z"),
        revocada: false,
        cerradaEn: new Date("2026-12-03T11:57:00.000Z"),
        ip: "190.10.10.3",
        dispositivo: "Firefox",
        ultimaRuta: null,
        usuario: BASE_USUARIO,
      },
    ]);

    const dtos = new Map(items.map((s) => [s.id, s.toDto()]));

    expect(dtos.get("ses-revocada-cerrada")).toMatchObject({
      activa: false,
      salidaEn: "2026-12-03T10:30:00.000Z",
      ip: "Sesión web",
      dispositivo: "Última ruta: /clientes",
    });

    expect(dtos.get("ses-revocada-sin-cerrada")).toMatchObject({
      activa: false,
      salidaEn: "2026-12-03T09:15:00.000Z",
      ip: "Sesión web",
      dispositivo: "Safari · macOS",
    });

    expect(dtos.get("ses-inactiva-cerrada")).toMatchObject({
      activa: false,
      salidaEn: new Date(haceMasDeInactividad.getTime() + 30_000).toISOString(),
      dispositivo: "Navegador web",
    });

    expect(dtos.get("ses-expirada-sin-cerrada")).toMatchObject({
      activa: false,
      salidaEn: "2026-12-03T11:58:00.000Z",
      dispositivo: "Edge · /panel",
    });

    expect(dtos.get("ses-expirada-cerrada")).toMatchObject({
      activa: false,
      salidaEn: "2026-12-03T11:57:00.000Z",
      dispositivo: "Firefox",
    });
  });

  it("trunca ip y dispositivo al límite de LIMITES_SESION", async () => {
    const { items } = await listar([
      {
        publicId: "ses-larga",
        createdAt: new Date("2026-12-03T11:30:00.000Z"),
        ultimaActividadEn: new Date("2026-12-03T11:55:00.000Z"),
        expiraEn: new Date("2026-12-03T18:00:00.000Z"),
        revocada: false,
        cerradaEn: null,
        ip: "a".repeat(LIMITES_SESION.ip + 20),
        dispositivo: "d".repeat(150),
        ultimaRuta: "/ruta/" + "r".repeat(100),
        usuario: BASE_USUARIO,
      },
    ]);

    const [sesion] = items;
    const dto = sesion?.toDto();

    expect(dto?.ip.length).toBe(LIMITES_SESION.ip);
    expect(dto?.ip.endsWith("…")).toBe(true);
    expect(dto?.dispositivo.length).toBe(LIMITES_SESION.dispositivo);
    expect(dto?.dispositivo.endsWith("…")).toBe(true);
  });

  it("conserva el orden de la página, el total y las acciones de cada sesión", async () => {
    const fila = {
      createdAt: new Date("2026-12-03T11:30:00.000Z"),
      ultimaActividadEn: new Date("2026-12-03T11:55:00.000Z"),
      expiraEn: new Date("2026-12-03T18:00:00.000Z"),
      revocada: false,
      cerradaEn: null,
      ip: null,
      dispositivo: null,
      ultimaRuta: null,
      usuario: BASE_USUARIO,
    };
    const { items, total } = await listar([
      { ...fila, publicId: "a" },
      { ...fila, publicId: "b" },
    ]);

    expect(total).toBe(80);
    expect(items.map((s) => [s.id, s.toDto().accionesCount])).toEqual([
      ["a", 10],
      ["b", 20],
    ]);
  });
});

describe("PrismaLogAuditoriaRepository", () => {
  it("fuera de rango devuelve el total sin cargar filas, con filtros parametrizados", async () => {
    queryRawMock.mockReset();
    queryRawMock.mockResolvedValueOnce([{ id: null, total: 620 }]);

    const pagina = await new PrismaLogAuditoriaRepository().listarPagina(
      { q: "Única'; --", modulo: "clientes", rol: "TODOS" },
      { skip: 1000, take: 25 },
    );

    expect(pagina).toEqual({ items: [], total: 620 });
    const sql = queryRawMock.mock.calls[0]?.[0] as { sql: string; values: unknown[] };
    expect(sql.values).toEqual(expect.arrayContaining([patronSinTildes("unica'; --"), "clientes", 25, 1000]));
    expect(sql.sql).not.toContain("[nNñÑ]");
  });
});
