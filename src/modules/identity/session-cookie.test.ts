import { describe, expect, it } from "vitest";
import { esClienteMovil, leerTokenSesion, SESSION_COOKIE_NAME } from "./session-cookie";

function makeRequest(headers: Record<string, string> = {}): Request {
  return new Request("https://auren.local/api/auth/me", { headers });
}

describe("leerTokenSesion", () => {
  it("lee el token desde la cabecera Authorization: Bearer", () => {
    const req = makeRequest({ authorization: "Bearer tok-movil-123" });
    expect(leerTokenSesion(req)).toBe("tok-movil-123");
  });

  it("acepta el esquema bearer sin distinguir mayúsculas y recorta espacios extra", () => {
    const req = makeRequest({ authorization: "bearer    tok-movil-456   " });
    expect(leerTokenSesion(req)).toBe("tok-movil-456");
  });

  it("da precedencia a Authorization: Bearer sobre la cookie de sesión", () => {
    const req = makeRequest({
      authorization: "Bearer tok-bearer",
      cookie: `${SESSION_COOKIE_NAME}=tok-cookie`,
    });
    expect(leerTokenSesion(req)).toBe("tok-bearer");
  });

  it("recurre a la cookie auren_session cuando no hay cabecera Authorization", () => {
    const req = makeRequest({
      cookie: `otra=1; ${SESSION_COOKIE_NAME}=tok-cookie-789; tema=claro`,
    });
    expect(leerTokenSesion(req)).toBe("tok-cookie-789");
  });

  it("recurre a la cookie cuando Authorization no tiene un Bearer válido", () => {
    const reqBasic = makeRequest({
      authorization: "Basic dXNlcjpwYXNz",
      cookie: `${SESSION_COOKIE_NAME}=tok-cookie`,
    });
    expect(leerTokenSesion(reqBasic)).toBe("tok-cookie");

    const reqSinToken = makeRequest({
      authorization: "Bearer   ",
      cookie: `${SESSION_COOKIE_NAME}=tok-cookie`,
    });
    expect(leerTokenSesion(reqSinToken)).toBe("tok-cookie");
  });

  it("devuelve null ante cabeceras malformadas, vacías o ausentes", () => {
    expect(leerTokenSesion(makeRequest())).toBeNull();
    expect(leerTokenSesion(makeRequest({ authorization: "" }))).toBeNull();
    expect(leerTokenSesion(makeRequest({ authorization: "Bearer" }))).toBeNull();
    expect(leerTokenSesion(makeRequest({ authorization: "Bearer   " }))).toBeNull();
    expect(leerTokenSesion(makeRequest({ authorization: "Bearertok-sin-espacio" }))).toBeNull();
    expect(leerTokenSesion(makeRequest({ authorization: "Basic dXNlcjpwYXNz" }))).toBeNull();
    expect(leerTokenSesion(makeRequest({ cookie: `${SESSION_COOKIE_NAME}=%E0%A4%A` }))).toBeNull();
  });
});

describe("esClienteMovil", () => {
  it("devuelve true cuando X-Client-Type es mobile (case-insensitive y con espacios)", () => {
    expect(esClienteMovil(makeRequest({ "x-client-type": "mobile" }))).toBe(true);
    expect(esClienteMovil(makeRequest({ "X-Client-Type": "MOBILE" }))).toBe(true);
    expect(esClienteMovil(makeRequest({ "X-Client-Type": "  Mobile  " }))).toBe(true);
  });

  it("devuelve false cuando la cabecera falta o tiene otro valor", () => {
    expect(esClienteMovil(makeRequest())).toBe(false);
    expect(esClienteMovil(makeRequest({ "x-client-type": "" }))).toBe(false);
    expect(esClienteMovil(makeRequest({ "x-client-type": "web" }))).toBe(false);
    expect(esClienteMovil(makeRequest({ "x-client-type": "android" }))).toBe(false);
  });
});
