import { apiFetch } from "@/shared/presentation/api-client";
import type {
  ActualizarMiPerfilInput,
  ActualizarUsuarioInput,
  AuthSessionResponse,
  CambiarMiPasswordInput,
  CrearUsuarioInput,
  FiltrosUsuarios,
  LoginInput,
  RegistroInput,
  SesionActualResponse,
  UsuarioDto,
} from "../contracts";

export function fetchUsuarios(filtros: FiltrosUsuarios = {}): Promise<UsuarioDto[]> {
  const params = new URLSearchParams();
  if (filtros.q?.trim()) params.set("q", filtros.q.trim());
  if (filtros.rol && filtros.rol !== "TODOS") params.set("rol", filtros.rol);
  if (filtros.estado) params.set("estado", filtros.estado);

  const qs = params.toString();
  return apiFetch<UsuarioDto[]>(qs ? `/api/usuarios?${qs}` : "/api/usuarios");
}

export function postCrearUsuario(input: CrearUsuarioInput): Promise<UsuarioDto> {
  return apiFetch<UsuarioDto>("/api/usuarios", {
    method: "POST",
    body: input,
  });
}

export function patchActualizarUsuario(
  id: string,
  input: Partial<ActualizarUsuarioInput>,
): Promise<UsuarioDto> {
  return apiFetch<UsuarioDto>(`/api/usuarios/${id}`, {
    method: "PATCH",
    body: input,
  });
}

export function deleteEliminarUsuario(
  id: string,
  opciones?: { permanente?: boolean },
): Promise<{ ok: boolean }> {
  const qs = opciones?.permanente ? "?permanente=true" : "";
  return apiFetch<{ ok: boolean }>(`/api/usuarios/${id}${qs}`, {
    method: "DELETE",
  });
}

export function postLogin(input: LoginInput): Promise<AuthSessionResponse> {
  return apiFetch<AuthSessionResponse>("/api/auth/login", {
    method: "POST",
    body: input,
  });
}

export function postReactivarCuenta(input: LoginInput): Promise<AuthSessionResponse> {
  return apiFetch<AuthSessionResponse>("/api/auth/reactivar", {
    method: "POST",
    body: input,
  });
}

export function postRegistro(input: RegistroInput): Promise<AuthSessionResponse> {
  return apiFetch<AuthSessionResponse>("/api/auth/register", {
    method: "POST",
    body: input,
  });
}

export function fetchSesionActual(): Promise<SesionActualResponse> {
  return apiFetch<SesionActualResponse>("/api/auth/me");
}

export function postLogout(): Promise<{ ok: boolean }> {
  return apiFetch<{ ok: boolean }>("/api/auth/logout", {
    method: "POST",
  });
}

export function patchActualizarMiPerfil(
  input: Partial<ActualizarMiPerfilInput>,
): Promise<SesionActualResponse> {
  return apiFetch<SesionActualResponse>("/api/auth/me", {
    method: "PATCH",
    body: input,
  });
}

export function patchCambiarMiPassword(
  input: CambiarMiPasswordInput,
): Promise<{ ok: boolean }> {
  return apiFetch<{ ok: boolean }>("/api/auth/me", {
    method: "PATCH",
    body: input,
  });
}

export function deleteEliminarMiCuenta(
  opciones?: { permanente?: boolean },
): Promise<{ ok: boolean }> {
  const qs = opciones?.permanente ? "?permanente=true" : "";
  return apiFetch<{ ok: boolean }>(`/api/auth/me${qs}`, {
    method: "DELETE",
  });
}
