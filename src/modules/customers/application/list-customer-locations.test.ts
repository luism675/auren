import { describe, expect, it } from "vitest";
import { ForbiddenError } from "@/shared/domain/errors";
import { InMemoryClienteRepository } from "../infrastructure/in-memory-customer-repository";
import { ListarUbicacionesClientes } from "./list-customer-locations";

describe("ListarUbicacionesClientes", () => {
  it("ordena por cantidad de clientes y luego por nombre", async () => {
    const repo = new InMemoryClienteRepository();
    repo.contarPorUbicacion = async () => ({
      municipios: [
        { nombre: "Sabaneta", clientes: 1 },
        { nombre: "Ábrego", clientes: 1 },
        { nombre: "Medellín", clientes: 4 },
      ],
      barrios: [],
    });
    const res = await new ListarUbicacionesClientes(repo).ejecutar({ id: "a", rol: "ADMIN" });
    expect(res.municipios.map((m) => m.nombre)).toEqual(["Medellín", "Ábrego", "Sabaneta"]);
  });

  it("rechaza al técnico", async () => {
    const uc = new ListarUbicacionesClientes(new InMemoryClienteRepository());
    await expect(uc.ejecutar({ id: "t", rol: "TECNICO" })).rejects.toThrow(ForbiddenError);
  });
});
