import "dotenv/config";
import { Argon2PasswordHasher } from "../src/shared/infrastructure/security/argon2-password-hasher";
import { prisma } from "../src/shared/infrastructure/prisma/client";
import { PASSWORD_DEMO, SEED_USUARIOS } from "../src/modules/identity/infrastructure/user-seed";

const SERVICIOS_DEMO = [
  {
    publicId: "33333333-3333-4333-8333-333333333301",
    nombre: "Fumigación residencial integral",
    descripcion: "Control general de insectos rastreros y voladores en hogares y apartamentos.",
    precioBase: 145000,
    frecuenciaRefuerzoDias: 90,
    requiereCertificado: true,
    activo: true,
  },
  {
    publicId: "33333333-3333-4333-8333-333333333302",
    nombre: "Desratización comercial y bodegas",
    descripcion: "Instalación y monitoreo de estaciones cebaderas con certificado sanitario.",
    precioBase: 280000,
    frecuenciaRefuerzoDias: 60,
    requiereCertificado: true,
    activo: true,
  },
  {
    publicId: "33333333-3333-4333-8333-333333333303",
    nombre: "Control especializado de termitas y comején",
    descripcion: "Barrera química e inyección en madera estructural.",
    precioBase: 390000,
    frecuenciaRefuerzoDias: 180,
    requiereCertificado: true,
    activo: true,
  },
] as const;

async function main() {
  const hasher = new Argon2PasswordHasher();
  const demoPasswordHash = await hasher.hashear(PASSWORD_DEMO);

  for (const seed of SEED_USUARIOS) {
    await prisma.usuario.upsert({
      where: { publicId: seed.id },
      create: {
        publicId: seed.id,
        nombre: seed.nombre,
        apellido: seed.apellido,
        email: seed.email,
        telefono: seed.telefono,
        rol: seed.rol,
        activo: seed.activo,
        passwordHash: demoPasswordHash,
        createdAt: new Date(seed.createdAt),
        deletedAt: null,
      },
      update: {
        nombre: seed.nombre,
        apellido: seed.apellido,
        email: seed.email,
        telefono: seed.telefono,
        rol: seed.rol,
        activo: seed.activo,
        deletedAt: null,
      },
    });
  }

  const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD?.trim();
  if (adminEmail && adminPassword) {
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

  await prisma.configuracionEmpresa.upsert({
    where: { id: 1 },
    create: {
      id: 1,
      nombre: "Auren Control de Plagas S.A.S.",
      nit: "901.482.319-4",
      telefono: "3106678912",
      correo: "contacto@auren.co",
      direccion: "Cra. 43A #14-57, El Poblado, Medellín",
      colorPrimario: "#0F3D2E",
      textoCertificado: null,
      diasVigenciaPortal: 30,
    },
    update: {},
  });

  for (const servicio of SERVICIOS_DEMO) {
    await prisma.servicio.upsert({
      where: { nombre: servicio.nombre },
      create: { ...servicio },
      update: {
        descripcion: servicio.descripcion,
        precioBase: servicio.precioBase,
        frecuenciaRefuerzoDias: servicio.frecuenciaRefuerzoDias,
        requiereCertificado: servicio.requiereCertificado,
        activo: servicio.activo,
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (err) => {
    console.error("Error ejecutando seed:", err);
    await prisma.$disconnect();
    process.exit(1);
  });
