import { describe, expect, it } from "vitest";
import { ROLES } from "@/shared/application/actor";
import { Rol as PrismaRol } from "./generated/enums";

describe("Sincronización enum Rol (Prisma vs shared/application/actor)", () => {
  it("mantiene exactamente los mismos roles en Prisma y en el dominio compartido", () => {
    const prismaRoles = [...Object.values(PrismaRol)].sort();
    const sharedRoles = [...ROLES].sort();
    expect(sharedRoles).toEqual(prismaRoles);
  });
});
