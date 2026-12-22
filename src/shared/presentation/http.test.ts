import { describe, expect, it } from "vitest";
import { TooManyRequestsError } from "@/shared/domain/errors";
import { handle } from "./http";

const responder = (error: Error) =>
  handle(async () => {
    throw error;
  })(new Request("http://localhost/api"), { params: Promise.resolve({}) });

describe("handle", () => {
  it("responde 429 con Retry-After cuando el error indica la espera", async () => {
    const res = await responder(new TooManyRequestsError("Espere", 42));

    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).toBe("42");
    expect(await res.json()).toEqual({ error: { code: "TOO_MANY_REQUESTS", message: "Espere" } });
  });

  it("omite Retry-After si el error no indica la espera", async () => {
    const res = await responder(new TooManyRequestsError("Espera"));

    expect(res.status).toBe(429);
    expect(res.headers.has("Retry-After")).toBe(false);
  });
});
