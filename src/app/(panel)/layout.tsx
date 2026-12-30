import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NOMBRE_COOKIE_SESION, obtenerSesionDesdeToken } from "@/modules/identity";
import { makeConfiguracionQuery } from "@/modules/settings";
import { PanelShell } from "@/shared/presentation/layout/panel-shell";
import {
  COOKIE_SIDEBAR,
  COOKIE_TEMA,
  leerSidebarOculto,
  leerTema,
} from "@/shared/presentation/preferencias-panel";
import { TemaProvider } from "@/shared/presentation/tema-provider";
import { construirCssVariablesTema } from "@/shared/presentation/theme-color";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const token = cookieStore.get(NOMBRE_COOKIE_SESION)?.value;
  const [sesion, configuracion] = await Promise.all([
    obtenerSesionDesdeToken(token),
    makeConfiguracionQuery()
      .obtener()
      .catch(() => null),
  ]);

  if (!sesion) {
    redirect("/iniciar-sesion");
  }

  const cssTema = construirCssVariablesTema(configuracion?.colorPrimario);
  const marca = configuracion
    ? { nombre: configuracion.nombre, logoRuta: configuracion.logoRuta }
    : null;

  return (
    <TemaProvider temaInicial={leerTema(cookieStore.get(COOKIE_TEMA)?.value)}>
      <style>{cssTema}</style>
      <PanelShell
        usuario={sesion.usuario}
        marca={marca}
        sidebarOcultoInicial={leerSidebarOculto(cookieStore.get(COOKIE_SIDEBAR)?.value)}
      >
        {children}
      </PanelShell>
    </TemaProvider>
  );
}
