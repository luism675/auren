import { describe, expect, it } from "vitest";
import {
  crearAlmacenSolicitudes,
  InMemoryRequestRateLimiter,
} from "./in-memory-request-rate-limiter";

const LIMITE = { maximo: 2, ventanaMs: 60_000 };
const en = (ms: number) => new Date(1_800_000_000_000 + ms);

describe("InMemoryRequestRateLimiter", () => {
  it("permite hasta el límite, bloquea al superarlo y libera al pasar la ventana", async () => {
    const limiter = new InMemoryRequestRateLimiter(crearAlmacenSolicitudes());

    expect((await limiter.consumir("a", LIMITE, en(0))).permitido).toBe(true);
    expect((await limiter.consumir("a", LIMITE, en(10_000))).permitido).toBe(true);
    expect(await limiter.consumir("a", LIMITE, en(20_000))).toEqual({
      permitido: false,
      reintentarEnSegundos: 40,
    });
    expect((await limiter.consumir("a", LIMITE, en(59_999))).permitido).toBe(false);
    expect((await limiter.consumir("a", LIMITE, en(60_000))).permitido).toBe(true);
  });

  it("purga las entradas vencidas", async () => {
    const almacen = crearAlmacenSolicitudes();
    const limiter = new InMemoryRequestRateLimiter(almacen);
    await limiter.consumir("a", LIMITE, en(0));
    await limiter.consumir("b", LIMITE, en(0));

    await limiter.consumir("c", LIMITE, en(60_000));

    expect([...almacen.contadores.keys()]).toEqual(["c"]);
  });

  it("no supera el tope de tamaño y descarta la entrada más antigua", async () => {
    const almacen = crearAlmacenSolicitudes();
    const limiter = new InMemoryRequestRateLimiter(almacen, 3);
    for (const clave of ["a", "b", "c", "d", "e"]) {
      await limiter.consumir(clave, LIMITE, en(0));
    }

    expect([...almacen.contadores.keys()]).toEqual(["c", "d", "e"]);
  });

  it("comparte los contadores entre instancias del proceso", async () => {
    const limite = { maximo: 1, ventanaMs: 60_000 };
    await new InMemoryRequestRateLimiter().consumir("global", limite, en(0));

    const res = await new InMemoryRequestRateLimiter().consumir("global", limite, en(0));

    expect(res.permitido).toBe(false);
  });
});
