/** Página de gestión de empleados: administradores, asesores y operarios. */
export { EmpleadosPage } from "./presentation/pages/empleados-page";

/** Página de inicio de sesión para el equipo de trabajo. */
export { LoginPage } from "./presentation/pages/login-page";

/** Página de registro para crear una cuenta nueva en el panel. */
export { RegistroPage } from "./presentation/pages/registro-page";

/** Página de configuración de perfil personal y avatar del usuario autenticado. */
export { PerfilPage } from "./presentation/pages/perfil-page";

/** Indicador visual unificado de rol para usuarios del equipo. */
export { BadgeRolUsuario } from "./presentation/components/badge-rol-usuario";

/** Hooks de sesión actual y cierre de sesión para el shell del panel. */
export { useLogout, useSesionActual } from "./presentation/hooks/use-usuarios";
