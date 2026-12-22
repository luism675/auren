import { prisma } from "@/shared/infrastructure/prisma/client";
import { normalizarRutaArchivo } from "@/shared/infrastructure/storage/internal-path";
import { ConfiguracionEmpresa } from "../domain/company-settings";
import type { ConfiguracionRepository } from "../domain/company-settings-repository";

/** Adaptador de persistencia de la configuración única (id = 1) en PostgreSQL vía Prisma. */
export class PrismaConfiguracionRepository implements ConfiguracionRepository {
  async obtener(): Promise<ConfiguracionEmpresa> {
    const encontrada = await prisma.configuracionEmpresa.findUnique({ where: { id: 1 } });
    const fila =
      encontrada ??
      (await prisma.configuracionEmpresa.upsert({
        where: { id: 1 },
        create: {
          id: 1,
          nombre: "Auren Control de Plagas S.A.S.",
          nit: null,
          telefono: null,
          correo: null,
          direccion: null,
          logoRuta: null,
          colorPrimario: "#0F3D2E",
          diasVigenciaPortal: 30,
          politicaDatosUrl: null,
          correoHabeasData: null,
          avisoTratamientoDatos: null,
        },
        update: {},
      }));

    return ConfiguracionEmpresa.restaurar({
      id: fila.id,
      nombre: fila.nombre,
      nit: fila.nit,
      telefono: fila.telefono,
      correo: fila.correo,
      direccion: fila.direccion,
      logoRuta: fila.logoRuta ? normalizarRutaArchivo(fila.logoRuta) : null,
      colorPrimario: fila.colorPrimario,
      diasVigenciaPortal: fila.diasVigenciaPortal,
      politicaDatosUrl: fila.politicaDatosUrl,
      correoHabeasData: fila.correoHabeasData,
      avisoTratamientoDatos: fila.avisoTratamientoDatos,
      updatedAt: fila.updatedAt.toISOString(),
    });
  }

  async guardar(config: ConfiguracionEmpresa): Promise<void> {
    const d = config.toDto();
    const datos = {
      nombre: d.nombre,
      nit: d.nit,
      telefono: d.telefono,
      correo: d.correo,
      direccion: d.direccion,
      logoRuta: d.logoRuta,
      colorPrimario: d.colorPrimario,
      diasVigenciaPortal: d.diasVigenciaPortal,
      politicaDatosUrl: d.politicaDatosUrl,
      correoHabeasData: d.correoHabeasData,
      avisoTratamientoDatos: d.avisoTratamientoDatos,
    };

    await prisma.configuracionEmpresa.upsert({
      where: { id: 1 },
      create: { id: 1, ...datos },
      update: datos,
    });
  }
}
