import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/shared/infrastructure/prisma/client";
import { Sha256TokenHasher } from "@/shared/infrastructure/security/sha256-token-hasher";
import { leerTokenSesion } from "@/modules/identity/session-cookie";

const bodySchema = z.object({
  ruta: z.string().trim().min(1).max(200),
});

export async function POST(req: Request) {
  const token = leerTokenSesion(req);
  if (!token) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const tokenHash = new Sha256TokenHasher().hashear(token);
  await prisma.sesionAuth.updateMany({
    where: { refreshTokenHash: tokenHash, revocada: false },
    data: {
      ultimaActividadEn: new Date(),
      ultimaRuta: parsed.data.ruta,
    },
  });

  return NextResponse.json({ ok: true });
}
