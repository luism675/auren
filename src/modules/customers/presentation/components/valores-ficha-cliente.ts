import type {
  ActualizarClienteInput,
  ActualizarSedeInput,
  ClienteResumenDto,
} from "../../contracts";

/** Convierte el cliente del API en los valores iniciales del formulario de edición. */
export function aValoresFormulario(cliente: ClienteResumenDto): ActualizarClienteInput {
  return {
    tipo: cliente.tipo,
    nombre: cliente.nombre,
    apellido: cliente.apellido ?? "",
    razonSocial: cliente.razonSocial ?? "",
    documento: cliente.documento ?? "",
    telefono: cliente.telefono,
    correo: cliente.correo ?? "",
    aceptaContacto: cliente.aceptaContacto,
    notas: cliente.notas ?? "",
    sedes: cliente.sedes.map((sede) => ({
      id: sede.id,
      nombre: sede.nombre ?? "",
      direccion: sede.direccion,
      barrio: sede.barrio ?? "",
      municipio: sede.municipio,
      linkMaps: sede.linkMaps ?? "",
      tipoLugar: sede.tipoLugar || "Otro",
      areaM2: sede.areaM2 ?? null,
      contactoNombre: sede.contactoNombre ?? "",
      contactoTelefono: sede.contactoTelefono ?? "",
      notas: sede.notas ?? "",
      activa: sede.activa,
    })),
  };
}

/** Sede vacía (sin id) para agregar al formulario. */
export function sedeNueva(numero: number): ActualizarSedeInput {
  return {
    nombre: `Sede ${numero}`,
    direccion: "",
    barrio: "",
    municipio: "",
    linkMaps: "",
    tipoLugar: "Casa",
    areaM2: null,
    contactoNombre: "",
    contactoTelefono: "",
    notas: "",
    activa: true,
  };
}
