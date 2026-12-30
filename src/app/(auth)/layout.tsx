import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NOMBRE_COOKIE_SESION, obtenerSesionDesdeToken } from "@/modules/identity";
import { makeConfiguracionQuery } from "@/modules/settings";
import { COOKIE_TEMA, leerTema } from "@/shared/presentation/preferencias-panel";
import { TemaProvider } from "@/shared/presentation/tema-provider";
import { construirCssVariablesTema } from "@/shared/presentation/theme-color";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const token = cookieStore.get(NOMBRE_COOKIE_SESION)?.value;
  const [sesion, configuracion] = await Promise.all([
    obtenerSesionDesdeToken(token),
    makeConfiguracionQuery()
      .obtener()
      .catch(() => null),
  ]);

  if (sesion) {
    redirect("/citas");
  }

  const cssTema = construirCssVariablesTema(configuracion?.colorPrimario);

  return (
    <TemaProvider temaInicial={leerTema(cookieStore.get(COOKIE_TEMA)?.value)}>
      <style>{cssTema}</style>
      {children}
    </TemaProvider>
  );
}
