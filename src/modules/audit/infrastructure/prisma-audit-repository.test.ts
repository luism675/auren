import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { INACTIVIDAD_MAX_MS } from "@/modules/identity";
import { LIMITES_SESION } from "../domain/activity-session";

const { findManySesionesMock, findManyLogsMock } = vi.hoisted(() => ({
  findManySesionesMock: vi.fn(),
  findManyLogsMock: vi.fn(),
}));

vi.mock("@/shared/infrastructure/prisma/client", () => ({
  prisma: {
    sesionAuth: {
      findMany: findManySesionesMock,
    },
    registroAuditoria: {
      findMany: findManyLogsMock,
    },
  },
}));

const { PrismaSesionActividadRepository } = await import("./prisma-audit-repository");

const BASE_USUARIO = {
  id: 1,
  publicId: "usr-1",
  nombre: "Carolina",
  apellido: "Mejía",
  email: "carolina@auren.co",
  rol: "ADMIN" as const,
};

describe("PrismaSesionActividadRepository", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-03T12:00:00.000Z"));
    findManySesionesMock.mockReset();
    findManyLogsMock.mockReset();
    findManyLogsMock.mockResolvedValue([]);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("lee ip, dispositivo combinado con ultimaRuta y salidaEn null en sesión activa", async () => {
    findManySesionesMock.mockResolvedValue([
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

    const repo = new PrismaSesionActividadRepository();
    const [sesion] = await repo.listar();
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
    const ahora = new Date("2026-12-03T12:00:00.000Z");
    const haceMasDeInactividad = new Date(ahora.getTime() - INACTIVIDAD_MAX_MS - 60_000);

    findManySesionesMock.mockResolvedValue([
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

    const repo = new PrismaSesionActividadRepository();
    const dtos = new Map((await repo.listar()).map((s) => [s.id, s.toDto()]));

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
    findManySesionesMock.mockResolvedValue([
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

    const repo = new PrismaSesionActividadRepository();
    const [sesion] = await repo.listar();
    const dto = sesion?.toDto();

    expect(dto?.ip.length).toBe(LIMITES_SESION.ip);
    expect(dto?.ip.endsWith("…")).toBe(true);
    expect(dto?.dispositivo.length).toBe(LIMITES_SESION.dispositivo);
    expect(dto?.dispositivo.endsWith("…")).toBe(true);
  });
});
