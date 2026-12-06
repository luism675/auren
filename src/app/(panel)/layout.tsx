import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NOMBRE_COOKIE_SESION, obtenerSesionDesdeToken } from "@/modules/identity";
import { makeConfiguracionQuery } from "@/modules/settings";
import { PanelShell } from "@/shared/presentation/layout/panel-shell";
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
    <>
      <style>{cssTema}</style>
      <PanelShell usuario={sesion.usuario} marca={marca}>
        {children}
      </PanelShell>
    </>
  );
}
