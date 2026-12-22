import { beforeEach, describe, expect, it } from "vitest";
import { TooManyRequestsError } from "@/shared/domain/errors";
import {
  LIMITES_PORTAL,
  type AccionPortal,
  type LimiteSolicitudes,
  type RequestRateLimiter,
} from "../domain/request-rate-limiter";
import { LimitarSolicitudesPortal } from "./limit-portal-requests";

class ContadorEnMemoria implements RequestRateLimiter {
  readonly contadores = new Map<string, { usadas: number; venceEn: number }>();

  async consumir(clave: string, limite: LimiteSolicitudes, ahora: Date) {
    const ms = ahora.getTime();
    let contador = this.contadores.get(clave);
    if (!contador || contador.venceEn <= ms) {
      contador = { usadas: 0, venceEn: ms + limite.ventanaMs };
      this.contadores.set(clave, contador);
    }
    if (contador.usadas >= limite.maximo) {
      return { permitido: false, reintentarEnSegundos: (contador.venceEn - ms) / 1000 };
    }
    contador.usadas += 1;
    return { permitido: true, reintentarEnSegundos: 0 };
  }
}

describe("LimitarSolicitudesPortal", () => {
  let ahora: Date;
  let limiter: ContadorEnMemoria;
  let caso: LimitarSolicitudesPortal;

  beforeEach(() => {
    ahora = new Date("2026-01-15T15:00:00Z");
    limiter = new ContadorEnMemoria();
    caso = new LimitarSolicitudesPortal(
      limiter,
      { hashear: (valor) => `h${[...valor].reverse().join("")}` },
      { ahora: () => ahora },
    );
  });

  const pedir = (accion: AccionPortal, ip: string, token: string) =>
    caso.ejecutar({ accion, ip, token });

  async function agotarToken(accion: AccionPortal, token: string) {
    for (let i = 0; i < LIMITES_PORTAL[accion].porToken.maximo; i++) {
      await pedir(accion, `ip-${i}`, token);
    }
  }

  it("bloquea el token al superar su límite aunque cambie la IP, y lo libera al pasar la ventana", async () => {
    await agotarToken("crearOrden", "token-a");

    const error = await pedir("crearOrden", "otra-ip", "token-a").catch((e: unknown) => e);
    expect(error).toBeInstanceOf(TooManyRequestsError);
    expect(error).toMatchObject({
      message: "Ha realizado demasiadas solicitudes. Intente de nuevo en 60 minutos.",
      reintentarEnSegundos: 3600,
    });

    ahora = new Date(ahora.getTime() + LIMITES_PORTAL.crearOrden.porToken.ventanaMs);
    await expect(pedir("crearOrden", "otra-ip", "token-a")).resolves.toBeUndefined();
  });

  it("bloquea la IP que prueba tokens distintos, sin afectar a otras", async () => {
    for (let i = 0; i < LIMITES_PORTAL.lectura.porIp.maximo; i++) {
      await pedir("lectura", "ip-a", `token-${i}`);
    }
    const clavesAntes = limiter.contadores.size;

    await expect(pedir("lectura", "ip-a", "token-nuevo")).rejects.toThrow(TooManyRequestsError);
    expect(limiter.contadores.size).toBe(clavesAntes);
    await expect(pedir("lectura", "ip-b", "token-nuevo")).resolves.toBeUndefined();
  });

  it("cuenta por separado cada token y cada acción", async () => {
    await agotarToken("crearOrden", "token-a");

    await expect(pedir("crearOrden", "ip-x", "token-b")).resolves.toBeUndefined();
    await expect(pedir("lectura", "ip-x", "token-a")).resolves.toBeUndefined();
    await expect(pedir("escritura", "ip-x", "token-a")).resolves.toBeUndefined();
  });

  it("no guarda el token en claro", async () => {
    await pedir("lectura", "ip-a", "token-secreto");

    expect([...limiter.contadores.keys()].join()).not.toContain("token-secreto");
  });
});
