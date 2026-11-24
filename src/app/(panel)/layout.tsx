import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NOMBRE_COOKIE_SESION, obtenerSesionDesdeToken } from "@/modules/identity";
import { PanelShell } from "@/shared/presentation/layout/panel-shell";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const token = cookieStore.get(NOMBRE_COOKIE_SESION)?.value;
  const sesion = await obtenerSesionDesdeToken(token);

  if (!sesion) {
    redirect("/iniciar-sesion");
  }

  return <PanelShell usuario={sesion.usuario}>{children}</PanelShell>;
}
