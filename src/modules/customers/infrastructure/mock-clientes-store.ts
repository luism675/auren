import crypto from "node:crypto";
import type {
  ClienteResumenDto,
  CrearClienteDto,
  FiltrosClientes,
  SedeDto,
} from "../contracts";

const SEED_CLIENTES: ClienteResumenDto[] = [
  {
    id: "33333333-3333-4333-8333-333333333301",
    tipo: "EMPRESA",
    nombre: "Restaurante La Fogata",
    apellido: null,
    razonSocial: "Inversiones La Fogata S.A.S.",
    documento: "901458210-3",
    telefono: "3005148899",
    correo: "administracion@lafogata.co",
    codigoReferido: "FOGATA01",
    aceptaContacto: true,
    consentimientoEn: "2026-09-12T15:20:00.000Z",
    notas: "Requiere certificado INVIMA vigente cada mes.",
    createdAt: "2026-09-12T15:20:00.000Z",
    sedes: [
      {
        id: "44444444-4444-4444-8444-444444444401",
        nombre: "Sede Laureles",
        direccion: "Circular 74 # 39B-18",
        barrio: "Laureles",
        municipio: "Medellín",
        linkMaps: "https://maps.google.com/?q=6.2458,-75.5951",
        tipoLugar: "Restaurante",
        contactoNombre: "Martha Lucía Pérez",
        contactoTelefono: "3005148899",
        notas: "Atender antes de las 10:00 a. m. antes de apertura de cocina.",
        activa: true,
      },
      {
        id: "44444444-4444-4444-8444-444444444402",
        nombre: "Sede Poblado",
        direccion: "Carrera 43A # 11-45",
        barrio: "Manila",
        municipio: "Medellín",
        linkMaps: null,
        tipoLugar: "Restaurante",
        contactoNombre: "Diego Restrepo",
        contactoTelefono: "3019801122",
        notas: "Preguntar por jefe de bodega.",
        activa: true,
      },
    ],
  },
  {
    id: "33333333-3333-4333-8333-333333333302",
    tipo: "PERSONA",
    nombre: "Camila",
    apellido: "Salazar Vélez",
    razonSocial: null,
    documento: "1037612480",
    telefono: "3146723309",
    correo: "camila.salazar@gmail.com",
    codigoReferido: "CAMILA02",
    aceptaContacto: true,
    consentimientoEn: "2026-10-03T19:10:00.000Z",
    notas: "Tiene dos gatos en casa; usar productos pet-friendly.",
    createdAt: "2026-10-03T19:10:00.000Z",
    sedes: [
      {
        id: "44444444-4444-4444-8444-444444444403",
        nombre: "Casa principal",
        direccion: "Calle 38 Sur # 27-90 Casa 4",
        barrio: "Zúñiga",
        municipio: "Envigado",
        linkMaps: "https://maps.google.com/?q=6.1782,-75.5819",
        tipoLugar: "Casa",
        contactoNombre: "Camila Salazar",
        contactoTelefono: "3146723309",
        notas: "Portería solicita cédula al ingresar.",
        activa: true,
      },
    ],
  },
  {
    id: "33333333-3333-4333-8333-333333333303",
    tipo: "EMPRESA",
    nombre: "Bodega AgroAndes",
    apellido: null,
    razonSocial: "Distribuidora AgroAndes Ltda.",
    documento: "811029384-1",
    telefono: "3104829910",
    correo: "calidad@agroandes.com.co",
    codigoReferido: "AGRO03",
    aceptaContacto: true,
    consentimientoEn: "2026-10-18T14:05:00.000Z",
    notas: "Plan mensual de estaciones cebaderas.",
    createdAt: "2026-10-18T14:05:00.000Z",
    sedes: [
      {
        id: "44444444-4444-4444-8444-444444444404",
        nombre: "Bodega Sur",
        direccion: "Carrera 42 # 72-110 Bodega 8",
        barrio: "Santa María",
        municipio: "Itagüí",
        linkMaps: null,
        tipoLugar: "Bodega",
        contactoNombre: "Héctor Iván Maya",
        contactoTelefono: "3104829910",
        notas: "Obligatorio llevar botas de seguridad.",
        activa: true,
      },
    ],
  },
  {
    id: "33333333-3333-4333-8333-333333333304",
    tipo: "PERSONA",
    nombre: "Jorge Enrique",
    apellido: "Molina Duarte",
    razonSocial: null,
    documento: "71784320",
    telefono: "3158904412",
    correo: null,
    codigoReferido: "JORGE04",
    aceptaContacto: false,
    consentimientoEn: null,
    notas: null,
    createdAt: "2026-10-25T16:40:00.000Z",
    sedes: [
      {
        id: "44444444-4444-4444-8444-444444444405",
        nombre: "Apartamento",
        direccion: "Carrera 15 # 106-32 Apto 502",
        barrio: "Santa Bárbara",
        municipio: "Bogotá",
        linkMaps: null,
        tipoLugar: "Apartamento",
        contactoNombre: "Jorge Molina",
        contactoTelefono: "3158904412",
        notas: "Confirmar llegada por citófono.",
        activa: true,
      },
    ],
  },
  {
    id: "33333333-3333-4333-8333-333333333305",
    tipo: "EMPRESA",
    nombre: "Panadería El Trigal",
    apellido: null,
    razonSocial: "Panificadora El Trigal S.A.S.",
    documento: "900881234-7",
    telefono: "3203197745",
    correo: "compras@eltrigal.co",
    codigoReferido: "TRIGAL05",
    aceptaContacto: true,
    consentimientoEn: "2026-11-02T13:00:00.000Z",
    notas: null,
    createdAt: "2026-11-02T13:00:00.000Z",
    sedes: [
      {
        id: "44444444-4444-4444-8444-444444444406",
        nombre: "Punto Principal",
        direccion: "Calle 33 # 65C-22",
        barrio: "Conquistadores",
        municipio: "Medellín",
        linkMaps: "https://maps.google.com/?q=6.2389,-75.5812",
        tipoLugar: "Local comercial",
        contactoNombre: "Sandra Milena Ospina",
        contactoTelefono: "3203197745",
        notas: "Horario ideal después de las 7:00 p. m.",
        activa: true,
      },
    ],
  },
  {
    id: "33333333-3333-4333-8333-333333333306",
    tipo: "PERSONA",
    nombre: "Valentina",
    apellido: "Ríos Cardona",
    razonSocial: null,
    documento: "1017245990",
    telefono: "3112095588",
    correo: "vale.rios@outlook.com",
    codigoReferido: "VALE06",
    aceptaContacto: true,
    consentimientoEn: "2026-11-10T18:30:00.000Z",
    notas: "Solicitó refuerzo por presencia de comején en clóset.",
    createdAt: "2026-11-10T18:30:00.000Z",
    sedes: [
      {
        id: "44444444-4444-4444-8444-444444444407",
        nombre: "Casa Sabaneta",
        direccion: "Carrera 43A # 68 Sur-15",
        barrio: "Aves María",
        municipio: "Sabaneta",
        linkMaps: null,
        tipoLugar: "Casa",
        contactoNombre: "Valentina Ríos",
        contactoTelefono: "3112095588",
        notas: null,
        activa: true,
      },
    ],
  },
  {
    id: "33333333-3333-4333-8333-333333333307",
    tipo: "EMPRESA",
    nombre: "Hotel Mirador del Parque",
    apellido: null,
    razonSocial: "Hotelería Mirador S.A.S.",
    documento: "901234987-2",
    telefono: "3164412090",
    correo: "mantenimiento@miradordelparque.co",
    codigoReferido: "MIRADOR07",
    aceptaContacto: true,
    consentimientoEn: "2026-11-11T10:15:00.000Z",
    notas: "Control preventivo bimestral en habitaciones y lavandería.",
    createdAt: "2026-11-11T10:15:00.000Z",
    sedes: [
      {
        id: "44444444-4444-4444-8444-444444444408",
        nombre: "Sede Centro",
        direccion: "Calle 52 # 46-30",
        barrio: "La Candelaria",
        municipio: "Medellín",
        linkMaps: "https://maps.google.com/?q=6.2502,-75.5653",
        tipoLugar: "Local comercial",
        contactoNombre: "Óscar Mejía",
        contactoTelefono: "3164412090",
        notas: "Coordinar ingreso con recepción de turno.",
        activa: true,
      },
    ],
  },
  {
    id: "33333333-3333-4333-8333-333333333308",
    tipo: "PERSONA",
    nombre: "Mateo",
    apellido: "Londoño Aristizábal",
    razonSocial: null,
    documento: "1020456891",
    telefono: "3017789021",
    correo: "mateo.londono@gmail.com",
    codigoReferido: "MATEO08",
    aceptaContacto: true,
    consentimientoEn: "2026-11-12T15:00:00.000Z",
    notas: null,
    createdAt: "2026-11-12T15:00:00.000Z",
    sedes: [
      {
        id: "44444444-4444-4444-8444-444444444409",
        nombre: "Apartamento Belén",
        direccion: "Carrera 76 # 30A-45 Apto 804",
        barrio: "Belén Rosales",
        municipio: "Medellín",
        linkMaps: null,
        tipoLugar: "Apartamento",
        contactoNombre: "Mateo Londoño",
        contactoTelefono: "3017789021",
        notas: null,
        activa: true,
      },
    ],
  },
  {
    id: "33333333-3333-4333-8333-333333333309",
    tipo: "EMPRESA",
    nombre: "Clínica Veterinaria Huellas",
    apellido: null,
    razonSocial: "Servicios Veterinarios Huellas Ltda.",
    documento: "900654321-8",
    telefono: "3176098844",
    correo: "gerencia@huellasvet.co",
    codigoReferido: "HUELLAS09",
    aceptaContacto: true,
    consentimientoEn: "2026-11-13T09:40:00.000Z",
    notas: "Usar insumos sin olor residual para áreas de hospitalización.",
    createdAt: "2026-11-13T09:40:00.000Z",
    sedes: [
      {
        id: "44444444-4444-4444-8444-444444444410",
        nombre: "Sede Envigado",
        direccion: "Avenida El Poblado # 29 Sur-40",
        barrio: "Jardines",
        municipio: "Envigado",
        linkMaps: null,
        tipoLugar: "Local comercial",
        contactoNombre: "Dra. Paula Andrea Cano",
        contactoTelefono: "3176098844",
        notas: "Atender domingos o después de las 6:00 p. m.",
        activa: true,
      },
    ],
  },
  {
    id: "33333333-3333-4333-8333-333333333310",
    tipo: "PERSONA",
    nombre: "Lucía",
    apellido: "Giraldo Montoya",
    razonSocial: null,
    documento: "43890123",
    telefono: "3125547710",
    correo: null,
    codigoReferido: "LUCIA10",
    aceptaContacto: false,
    consentimientoEn: null,
    notas: "Prefiere confirmación por llamada telefónica.",
    createdAt: "2026-11-14T11:20:00.000Z",
    sedes: [
      {
        id: "44444444-4444-4444-8444-444444444411",
        nombre: "Casa Bello",
        direccion: "Diagonal 55 # 37-18",
        barrio: "Niquía",
        municipio: "Bello",
        linkMaps: null,
        tipoLugar: "Casa",
        contactoNombre: "Lucía Giraldo",
        contactoTelefono: "3125547710",
        notas: null,
        activa: true,
      },
    ],
  },
  {
    id: "33333333-3333-4333-8333-333333333311",
    tipo: "EMPRESA",
    nombre: "Supermercado La Economía",
    apellido: null,
    razonSocial: "Comercializadora La Economía S.A.S.",
    documento: "890901223-5",
    telefono: "3048126655",
    correo: "operaciones@laeconomia.com.co",
    codigoReferido: "ECONO11",
    aceptaContacto: true,
    consentimientoEn: "2026-11-15T14:50:00.000Z",
    notas: "Dos puntos de venta con certificación sanitaria mensual.",
    createdAt: "2026-11-15T14:50:00.000Z",
    sedes: [
      {
        id: "44444444-4444-4444-8444-444444444412",
        nombre: "Punto Rionegro",
        direccion: "Carrera 50 # 44-12",
        barrio: "Centro",
        municipio: "Rionegro",
        linkMaps: "https://maps.google.com/?q=6.1551,-75.3737",
        tipoLugar: "Local comercial",
        contactoNombre: "Fabio Nelson Toro",
        contactoTelefono: "3048126655",
        notas: "Entregar certificado en físico y digital.",
        activa: true,
      },
      {
        id: "44444444-4444-4444-8444-444444444413",
        nombre: "Bodega Llanogrande",
        direccion: "Kilómetro 6 Vía Llanogrande Bodega 3",
        barrio: "Llanogrande",
        municipio: "Rionegro",
        linkMaps: null,
        tipoLugar: "Bodega",
        contactoNombre: "Fabio Nelson Toro",
        contactoTelefono: "3048126655",
        notas: null,
        activa: true,
      },
    ],
  },
  {
    id: "33333333-3333-4333-8333-333333333312",
    tipo: "PERSONA",
    nombre: "Sebastián",
    apellido: "Vargas Quintero",
    razonSocial: null,
    documento: "1018432910",
    telefono: "3194021178",
    correo: "sebas.vargas@hotmail.com",
    codigoReferido: "SEBAS12",
    aceptaContacto: true,
    consentimientoEn: "2026-11-16T17:10:00.000Z",
    notas: null,
    createdAt: "2026-11-16T17:10:00.000Z",
    sedes: [
      {
        id: "44444444-4444-4444-8444-444444444414",
        nombre: "Apartamento Chapinero",
        direccion: "Calle 63 # 9A-28 Apto 301",
        barrio: "Chapinero",
        municipio: "Bogotá",
        linkMaps: null,
        tipoLugar: "Apartamento",
        contactoNombre: "Sebastián Vargas",
        contactoTelefono: "3194021178",
        notas: "Avisar 20 minutos antes de llegar.",
        activa: true,
      },
    ],
  },
  {
    id: "33333333-3333-4333-8333-333333333313",
    tipo: "EMPRESA",
    nombre: "Café Origen Andino",
    apellido: null,
    razonSocial: "Tostadora Origen Andino S.A.S.",
    documento: "901776543-0",
    telefono: "3009182736",
    correo: "calidad@origenandino.co",
    codigoReferido: "ORIGEN13",
    aceptaContacto: true,
    consentimientoEn: "2026-11-17T08:25:00.000Z",
    notas: "Control de gorgojo y polilla en zona de almacenamiento.",
    createdAt: "2026-11-17T08:25:00.000Z",
    sedes: [
      {
        id: "44444444-4444-4444-8444-444444444415",
        nombre: "Planta Guayabal",
        direccion: "Carrera 52 # 10-85",
        barrio: "Cristo Rey",
        municipio: "Medellín",
        linkMaps: null,
        tipoLugar: "Bodega",
        contactoNombre: "Natalia Vélez",
        contactoTelefono: "3009182736",
        notas: "Ingreso por muelle lateral.",
        activa: true,
      },
    ],
  },
  {
    id: "33333333-3333-4333-8333-333333333314",
    tipo: "PERSONA",
    nombre: "Diana Carolina",
    apellido: "Patiño Henao",
    razonSocial: null,
    documento: "1036619842",
    telefono: "3136549087",
    correo: "diana.patino@gmail.com",
    codigoReferido: "DIANA14",
    aceptaContacto: false,
    consentimientoEn: null,
    notas: null,
    createdAt: "2026-11-18T12:40:00.000Z",
    sedes: [
      {
        id: "44444444-4444-4444-8444-444444444416",
        nombre: "Casa La Estrella",
        direccion: "Calle 80 Sur # 58-24",
        barrio: "Ferrería",
        municipio: "La Estrella",
        linkMaps: null,
        tipoLugar: "Casa",
        contactoNombre: "Diana Patiño",
        contactoTelefono: "3136549087",
        notas: null,
        activa: true,
      },
    ],
  },
];

const globalStore = globalThis as unknown as {
  __mockClientes?: ClienteResumenDto[];
};

function getClientesStore(): ClienteResumenDto[] {
  if (!globalStore.__mockClientes) {
    globalStore.__mockClientes = SEED_CLIENTES.map((cliente) => ({
      ...cliente,
      sedes: cliente.sedes.map((sede) => ({ ...sede })),
    }));
  }
  return globalStore.__mockClientes;
}

function soloDigitos(valor: string): string {
  return valor.replace(/\D/g, "");
}

function textoOpcional(valor: string): string | null {
  const limpio = valor.trim();
  return limpio.length > 0 ? limpio : null;
}

function generarCodigoReferido(nombre: string, existentes: ClienteResumenDto[]): string {
  const prefijo =
    nombre
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z]/g, "")
      .toUpperCase()
      .slice(0, 5) || "AUREN";

  let intento = "";
  do {
    const sufijo = crypto.randomBytes(2).toString("hex").toUpperCase();
    intento = `${prefijo}${sufijo}`;
  } while (existentes.some((c) => c.codigoReferido === intento));

  return intento;
}

export function listarClientes(filtros: FiltrosClientes = {}) {
  const todos = getClientesStore();
  const q = filtros.q?.trim().toLowerCase() ?? "";
  const qDigitos = soloDigitos(q);

  const filtrados = todos.filter((cliente) => {
    if (filtros.tipo && filtros.tipo !== "TODOS" && cliente.tipo !== filtros.tipo) {
      return false;
    }
    if (filtros.consentimiento === "SI" && !cliente.aceptaContacto) {
      return false;
    }
    if (!q) return true;

    const nombreCompleto = `${cliente.nombre} ${cliente.apellido ?? ""}`.toLowerCase();
    const razon = (cliente.razonSocial ?? "").toLowerCase();
    const doc = (cliente.documento ?? "").toLowerCase();
    const correo = (cliente.correo ?? "").toLowerCase();
    const coincideTexto =
      nombreCompleto.includes(q) ||
      razon.includes(q) ||
      doc.includes(q) ||
      correo.includes(q) ||
      cliente.sedes.some(
        (s) =>
          s.direccion.toLowerCase().includes(q) ||
          s.municipio.toLowerCase().includes(q),
      );
    const coincideTelefono =
      qDigitos.length > 0 && soloDigitos(cliente.telefono).includes(qDigitos);

    return coincideTexto || coincideTelefono;
  });

  const ordenados = [...filtrados].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return {
    items: ordenados,
    total: ordenados.length,
    resumen: {
      total: todos.length,
      personas: todos.filter((c) => c.tipo === "PERSONA").length,
      empresas: todos.filter((c) => c.tipo === "EMPRESA").length,
      conConsentimiento: todos.filter((c) => c.aceptaContacto).length,
    },
  };
}

export function crearClienteMock(dto: CrearClienteDto): ClienteResumenDto {
  const store = getClientesStore();
  const ahora = new Date().toISOString();
  const telefonoLimpio = soloDigitos(dto.telefono);
  const contactoTelefonoLimpio = dto.sedeInicial.contactoTelefono
    ? soloDigitos(dto.sedeInicial.contactoTelefono)
    : null;

  const nuevaSede: SedeDto = {
    id: crypto.randomUUID(),
    nombre: textoOpcional(dto.sedeInicial.nombre) ?? "Sede principal",
    direccion: dto.sedeInicial.direccion.trim(),
    barrio: textoOpcional(dto.sedeInicial.barrio),
    municipio: dto.sedeInicial.municipio.trim(),
    linkMaps: textoOpcional(dto.sedeInicial.linkMaps),
    tipoLugar: textoOpcional(dto.sedeInicial.tipoLugar),
    contactoNombre: textoOpcional(dto.sedeInicial.contactoNombre),
    contactoTelefono: contactoTelefonoLimpio || null,
    notas: textoOpcional(dto.sedeInicial.notas),
    activa: true,
  };

  const nuevoCliente: ClienteResumenDto = {
    id: crypto.randomUUID(),
    tipo: dto.tipo,
    nombre: dto.nombre.trim(),
    apellido: dto.tipo === "PERSONA" ? textoOpcional(dto.apellido) : null,
    razonSocial: dto.tipo === "EMPRESA" ? textoOpcional(dto.razonSocial) : null,
    documento: textoOpcional(dto.documento),
    telefono: telefonoLimpio,
    correo: textoOpcional(dto.correo),
    codigoReferido: generarCodigoReferido(dto.nombre, store),
    aceptaContacto: dto.aceptaContacto,
    consentimientoEn: dto.aceptaContacto ? ahora : null,
    notas: textoOpcional(dto.notas),
    createdAt: ahora,
    sedes: [nuevaSede],
  };

  store.unshift(nuevoCliente);
  return nuevoCliente;
}

export function buscarClientePorId(id: string): ClienteResumenDto | null {
  return getClientesStore().find((c) => c.id === id) ?? null;
}

export function buscarSedePorId(sedeId: string): { cliente: ClienteResumenDto; sede: SedeDto } | null {
  for (const cliente of getClientesStore()) {
    const sede = cliente.sedes.find((s) => s.id === sedeId);
    if (sede) return { cliente, sede };
  }
  return null;
}

export function existeTelefonoMock(telefono: string): boolean {
  const digits = soloDigitos(telefono);
  if (!digits) return false;
  return getClientesStore().some((c) => soloDigitos(c.telefono) === digits);
}
