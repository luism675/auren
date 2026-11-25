import "dotenv/config";
import { Argon2PasswordHasher } from "../src/shared/infrastructure/security/argon2-password-hasher";
import { prisma } from "../src/shared/infrastructure/prisma/client";
import { PASSWORD_DEMO, SEED_USUARIOS } from "../src/modules/identity/infrastructure/user-seed";
import { SEED_CLIENTES } from "../src/modules/customers/infrastructure/customer-seed";
import { SEED_SERVICIOS } from "../src/modules/catalog/infrastructure/service-seed";
import { buildSeedOrdenes } from "../src/modules/workorders/infrastructure/work-order-seed";

const COBROS_DEMO: ReadonlyArray<{
  publicId: string;
  ordenPublicId: string;
  valor: number;
  valorPagado: number;
  metodo: "EFECTIVO" | "TRANSFERENCIA" | "TARJETA" | "OTRO";
  estado: "PENDIENTE" | "PARCIAL" | "PAGADO";
  referencia: string | null;
  numeroFactura: string | null;
}> = [
  {
    publicId: "71111111-1111-4111-8111-111111111101",
    ordenPublicId: "55555555-5555-4555-8555-555555555505",
    valor: 180000,
    valorPagado: 180000,
    metodo: "TRANSFERENCIA",
    estado: "PAGADO",
    referencia: "TRF-908412",
    numeroFactura: "FE-4821",
  },
  {
    publicId: "71111111-1111-4111-8111-111111111102",
    ordenPublicId: "55555555-5555-4555-8555-555555555514",
    valor: 120000,
    valorPagado: 120000,
    metodo: "EFECTIVO",
    estado: "PAGADO",
    referencia: "REC-0194",
    numeroFactura: "FE-4818",
  },
  {
    publicId: "71111111-1111-4111-8111-111111111106",
    ordenPublicId: "55555555-5555-4555-8555-555555555501",
    valor: 198000,
    valorPagado: 100000,
    metodo: "TRANSFERENCIA",
    estado: "PARCIAL",
    referencia: "ABN-3321",
    numeroFactura: null,
  },
  {
    publicId: "71111111-1111-4111-8111-111111111108",
    ordenPublicId: "55555555-5555-4555-8555-555555555508",
    valor: 216000,
    valorPagado: 108000,
    metodo: "TARJETA",
    estado: "PARCIAL",
    referencia: "POS-0912",
    numeroFactura: null,
  },
];

async function seedUsuarios() {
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
}

async function seedCatalogoYClientes() {
  for (const servicio of SEED_SERVICIOS) {
    const datos = {
      nombre: servicio.nombre,
      descripcion: servicio.descripcion,
      precioMinM2: servicio.precioMinM2,
      precioMaxM2: servicio.precioMaxM2,
      frecuenciaRefuerzoDias: servicio.frecuenciaRefuerzoDias,
      requiereCertificado: servicio.requiereCertificado,
      activo: servicio.activo,
    };
    await prisma.servicio.upsert({
      where: { publicId: servicio.id },
      create: { publicId: servicio.id, ...datos },
      update: datos,
    });
  }

  for (const seed of SEED_CLIENTES) {
    const clienteRow = await prisma.cliente.upsert({
      where: { publicId: seed.id },
      create: {
        publicId: seed.id,
        tipo: seed.tipo,
        nombre: seed.nombre,
        apellido: seed.apellido,
        razonSocial: seed.razonSocial,
        documento: seed.documento,
        telefono: seed.telefono,
        correo: seed.correo,
        codigoReferido: seed.codigoReferido,
        aceptaContacto: seed.aceptaContacto,
        consentimientoEn: seed.consentimientoEn ? new Date(seed.consentimientoEn) : null,
        notas: seed.notas,
        createdAt: new Date(seed.createdAt),
        deletedAt: null,
      },
      update: {
        tipo: seed.tipo,
        nombre: seed.nombre,
        apellido: seed.apellido,
        razonSocial: seed.razonSocial,
        documento: seed.documento,
        telefono: seed.telefono,
        correo: seed.correo,
        aceptaContacto: seed.aceptaContacto,
        consentimientoEn: seed.consentimientoEn ? new Date(seed.consentimientoEn) : null,
        notas: seed.notas,
        deletedAt: null,
      },
      select: { id: true },
    });

    for (const sede of seed.sedes) {
      const datosSede = {
        nombre: sede.nombre,
        direccion: sede.direccion,
        barrio: sede.barrio,
        municipio: sede.municipio,
        linkMaps: sede.linkMaps,
        tipoLugar: sede.tipoLugar,
        areaM2: sede.areaM2,
        contactoNombre: sede.contactoNombre,
        contactoTelefono: sede.contactoTelefono,
        notas: sede.notas,
        activa: sede.activa,
      };
      await prisma.sede.upsert({
        where: { publicId: sede.id },
        create: { publicId: sede.id, clienteId: clienteRow.id, ...datosSede },
        update: datosSede,
      });
    }
  }
}

async function seedOrdenesYCobros() {
  for (const orden of buildSeedOrdenes()) {
    const [cliente, sede, servicio, tecnico] = await Promise.all([
      prisma.cliente.findUnique({ where: { publicId: orden.clienteId }, select: { id: true } }),
      prisma.sede.findUnique({ where: { publicId: orden.sedeId }, select: { id: true } }),
      prisma.servicio.findUnique({ where: { publicId: orden.servicioId }, select: { id: true } }),
      orden.tecnicoId
        ? prisma.usuario.findUnique({ where: { publicId: orden.tecnicoId }, select: { id: true } })
        : Promise.resolve(null),
    ]);
    if (!cliente || !sede || !servicio) continue;

    const datos = {
      clienteId: cliente.id,
      sedeId: sede.id,
      servicioId: servicio.id,
      tecnicoId: tecnico?.id ?? null,
      estado: orden.estado,
      fechaProgramada: orden.fechaProgramada ? new Date(orden.fechaProgramada) : null,
      valorCotizado: orden.valorCotizado,
      descuentoValor: orden.descuentoValor,
      cuponCodigo: orden.cuponCodigo,
      metodoPagoAcordado: orden.metodoPagoAcordado,
      estadoPago: orden.estadoPago,
      valorPagado: orden.valorPagado,
      observaciones: orden.observaciones,
      observacionFinal: orden.observacionFinal,
      proximaVisita: orden.proximaVisita ? new Date(orden.proximaVisita) : null,
    };

    await prisma.ordenServicio.upsert({
      where: { publicId: orden.id },
      create: {
        publicId: orden.id,
        numero: orden.numero,
        ...datos,
        createdAt: new Date(orden.createdAt),
      },
      update: datos,
    });
  }

  for (const cobro of COBROS_DEMO) {
    const orden = await prisma.ordenServicio.findUnique({
      where: { publicId: cobro.ordenPublicId },
      select: { id: true },
    });
    if (!orden) continue;

    const datos = {
      valor: cobro.valor,
      valorPagado: cobro.valorPagado,
      metodo: cobro.metodo,
      estado: cobro.estado,
      referencia: cobro.referencia,
      numeroFactura: cobro.numeroFactura,
      pagadoEn: new Date(),
    };
    await prisma.cobro.upsert({
      where: { ordenId: orden.id },
      create: { publicId: cobro.publicId, ordenId: orden.id, ...datos },
      update: datos,
    });
  }
}

async function main() {
  await seedUsuarios();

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

  await seedCatalogoYClientes();
  await seedOrdenesYCobros();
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
