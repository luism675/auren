import { apiFetch } from "@/shared/presentation/api-client";
import type {
  ActualizarUsuarioInput,
  AuthSessionResponse,
  CrearUsuarioInput,
  FiltrosUsuarios,
  LoginInput,
  RegistroInput,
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

export function postLogin(input: LoginInput): Promise<AuthSessionResponse> {
  return apiFetch<AuthSessionResponse>("/api/auth/login", {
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
