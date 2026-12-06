import type { ConfiguracionEmpresaDto } from "../../contracts";

export type BreakUiDataset = "demo" | "worst" | "empty" | "media" | "loading" | "error";

export const BREAK_UI_OPTIONS: ReadonlyArray<{
  value: BreakUiDataset;
  label: string;
}> = [
  { value: "demo", label: "Demo data" },
  { value: "worst", label: "Worst case" },
  { value: "empty", label: "Empty" },
  { value: "media", label: "RTL / Media" },
  { value: "loading", label: "Loading" },
  { value: "error", label: "Error" },
];

const PANORAMIC_SVG = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4000 200" width="4000" height="200">',
  '<rect width="4000" height="200" fill="#0F3D2E" rx="24"/>',
  '<text x="2000" y="128" fill="#C4EC6B" font-family="sans-serif" font-size="84" font-weight="700" text-anchor="middle">CONTROL AMBIENTAL Y SANITARIO DEL VALLE S.A.S.</text>',
  "</svg>",
].join("");

const PANORAMIC_LOGO_DATA_URL = `data:image/svg+xml;base64,${
  typeof btoa === "function"
    ? btoa(PANORAMIC_SVG)
    : Buffer.from(PANORAMIC_SVG, "utf8").toString("base64")
}`;

const AVISO_DATOS_LARGO = Array.from(
  { length: 13 },
  (_, index) =>
    `Numeral ${index + 1}: En cumplimiento de la Ley 1581 de 2012 y el Decreto 1377 de 2013, la empresa titular informa que sus datos de contacto, sedes e historial de servicios serán tratados exclusivamente para programación operativa, emisión de certificados y recordatorios.`,
)
  .join(" ")
  .slice(0, 2480);

export const BREAK_UI_FIXTURES: Record<
  Exclude<BreakUiDataset, "demo" | "loading" | "error">,
  ConfiguracionEmpresaDto
> = {
  worst: {
    id: 1,
    nombre:
      "Servicios Integrales de Saneamiento Ambiental, Control Vectorial & Desinfección del Valle de Aburrá y Eje Cafetero S.A.S. (Operación 24/7)",
    nit: "901.482.910-4 · Reg. 88412-09",
    telefono: "+57 (604) 444-8899",
    correo:
      "bartholomew.fitzgerald+certificados@northwind-industries-holdings.example.com",
    direccion:
      "Carrera 43A # 14-109, Edificio Centro Empresarial El Poblado Torre Norte Piso 18 Oficina 1804, Medellín, Antioquia — Referencia: diagonal a la estación Poblado del Metro",
    logoRuta: PANORAMIC_LOGO_DATA_URL,
    colorPrimario: "#C4EC6B",
    diasVigenciaPortal: 1,
    politicaDatosUrl:
      "https://example.com/empresas/auren-control-integral/cumplimiento/ley-1581-2012/politica-de-tratamiento-de-datos-personales-v4?vigencia=2026&canal=portal-clientes&ref=9f8e7d6c5b4a",
    correoHabeasData:
      "proteccion.datos.personales+habeas-data@northwind-industries-holdings.example.com",
    avisoTratamientoDatos: AVISO_DATOS_LARGO,
    updatedAt: "2026-11-26T20:15:00.000Z",
  },
  empty: {
    id: 1,
    nombre: "Jo",
    nit: null,
    telefono: null,
    correo: null,
    direccion: null,
    logoRuta: null,
    colorPrimario: "#0F3D2E",
    diasVigenciaPortal: 1,
    politicaDatosUrl: null,
    correoHabeasData: null,
    avisoTratamientoDatos: null,
    updatedAt: "2026-11-01T12:00:00.000Z",
  },
  media: {
    id: 1,
    nombre: "🦊 Đặng Thị Ngọc Hân — نور الهدى Protección S.A.S.",
    nit: "800123456-7",
    telefono: "3001234567",
    correo: "a@b.test",
    direccion: "شارع 10، مبنى السلام — Barrio El Poblado",
    logoRuta: "https://example.invalid/logo-roto-404.png",
    colorPrimario: "#0F766E",
    diasVigenciaPortal: 365,
    politicaDatosUrl: "https://a.test/p",
    correoHabeasData: "a@b.test",
    avisoTratamientoDatos:
      "👩🏽‍💻 Aviso corto con secuencia ZWJ y etiqueta literal <img src=x onerror=alert(1)>.",
    updatedAt: "1970-01-01T00:00:00.000Z",
  },
};

export function isBreakUiDataset(raw: string | null): raw is BreakUiDataset {
  return BREAK_UI_OPTIONS.some((item) => item.value === raw);
}
