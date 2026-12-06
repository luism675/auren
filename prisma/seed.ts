import "dotenv/config";
import { SEED_SERVICIOS } from "../src/modules/catalog/infrastructure/service-seed";
import { prisma } from "../src/shared/infrastructure/prisma/client";
import { Argon2PasswordHasher } from "../src/shared/infrastructure/security/argon2-password-hasher";

async function seedAdminInicial() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD?.trim();

  if (!adminEmail || !adminPassword) {
    console.warn(
      "Aviso: SEED_ADMIN_EMAIL o SEED_ADMIN_PASSWORD no están configurados; se omite creación del ADMIN inicial.",
    );
    return;
  }

  const hasher = new Argon2PasswordHasher();
  const adminHash = await hasher.hashear(adminPassword);

  await prisma.usuario.upsert({
    where: { email: adminEmail },
    create: {
      nombre: "Administrador",
      apellido: "Principal",
      email: adminEmail,
      telefono: null,
      rol: "ADMIN",
      activo: true,
      passwordHash: adminHash,
    },
    update: {
      rol: "ADMIN",
      activo: true,
      passwordHash: adminHash,
      deletedAt: null,
    },
  });
}

async function seedServiciosBase() {
  for (const servicio of SEED_SERVICIOS.slice(0, 3)) {
    const datos = {
      nombre: servicio.nombre,
      descripcion: servicio.descripcion,
      precioMinM2: servicio.precioMinM2,
      precioMaxM2: servicio.precioMaxM2,
      frecuenciaRefuerzoDias: servicio.frecuenciaRefuerzoDias,
      activo: servicio.activo,
    };

    await prisma.servicio.upsert({
      where: { publicId: servicio.id },
      create: { publicId: servicio.id, ...datos },
      update: {},
    });
  }
}

async function main() {
  await seedAdminInicial();

  await prisma.configuracionEmpresa.upsert({
    where: { id: 1 },
    create: {
      id: 1,
      nombre: "Mi Empresa de Control de Plagas",
      nit: null,
      telefono: null,
      correo: null,
      direccion: null,
      colorPrimario: "#0F3D2E",
      diasVigenciaPortal: 30,
      politicaDatosUrl: null,
      correoHabeasData: null,
      avisoTratamientoDatos: null,
    },
    update: {},
  });

  await seedServiciosBase();
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (err) => {
    console.error("Error ejecutando seed de producción:", err);
    await prisma.$disconnect();
    process.exit(1);
  });
