"use client";

import {
  createContext,
  use,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  useForm,
  useWatch,
  type Control,
  type FieldErrors,
  type FieldPath,
  type UseFormRegister,
} from "react-hook-form";
import {
  actualizarConfiguracionSchema,
  type ActualizarConfiguracionInput,
  type ConfiguracionEmpresaDto,
} from "../../contracts";
import { useActualizarConfiguracion, useSubirLogo } from "../hooks/use-configuracion";
import {
  ALLOWED_LOGO_TYPES,
  MAX_LOGO_BYTES,
  TAB_POR_CAMPO,
  leerArchivoComoDataUrl,
  mergeWatchedValues,
  sonValoresIguales,
  toFormValues,
  type SeccionConfiguracion,
} from "../lib/configuracion-form-helpers";
import {
  COLOR_DEFAULT,
  calcularContrasteMarca,
  type ContrasteMarca,
} from "../lib/marca-utils";
import { ApiError } from "@/shared/presentation/api-client";
import { toast } from "@/shared/presentation/ui/toast";

export type { SeccionConfiguracion };

export interface ConfiguracionState {
  configuracion: ConfiguracionEmpresaDto;
  valores: ActualizarConfiguracionInput;
  errors: FieldErrors<ActualizarConfiguracionInput>;
  dirty: boolean;
  tabConError: Record<SeccionConfiguracion, boolean>;
  isSaving: boolean;
  isUploadingLogo: boolean;
  logoError: string | null;
  activeTab: SeccionConfiguracion;
  contrasteMarca: ContrasteMarca;
}

export interface ConfiguracionActions {
  setActiveTab: (tab: SeccionConfiguracion) => void;
  submitForm: () => void;
  resetChanges: () => void;
  uploadLogoFile: (event: ChangeEvent<HTMLInputElement>) => Promise<void>;
  removeLogo: () => Promise<void>;
  setColorPrimario: (hex: string) => void;
  restoreDefaultColor: () => void;
  triggerFileInput: () => void;
}

export interface ConfiguracionMeta {
  baseId: string;
  register: UseFormRegister<ActualizarConfiguracionInput>;
  control: Control<ActualizarConfiguracionInput>;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  defaultValues: ActualizarConfiguracionInput;
}

export interface ConfiguracionContextValue {
  state: ConfiguracionState;
  actions: ConfiguracionActions;
  meta: ConfiguracionMeta;
}

const ConfiguracionContext = createContext<ConfiguracionContextValue | null>(null);

export function useConfiguracionForm(): ConfiguracionContextValue {
  const ctx = use(ConfiguracionContext);
  if (!ctx) {
    throw new Error(
      "Los componentes de configuración deben usarse dentro de ConfiguracionProvider",
    );
  }
  return ctx;
}

export function ConfiguracionProvider({
  configuracion,
  onGuardarOverride,
  onSubirLogoOverride,
  children,
}: {
  configuracion: ConfiguracionEmpresaDto;
  onGuardarOverride?: (values: ActualizarConfiguracionInput) => Promise<ConfiguracionEmpresaDto>;
  onSubirLogoOverride?: (dataUrl: string) => Promise<ConfiguracionEmpresaDto>;
  children: ReactNode;
}) {
  const baseId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [activeTab, setActiveTab] = useState<SeccionConfiguracion>("empresa");
  const [logoError, setLogoError] = useState<string | null>(null);
  const [isFixtureBusy, setIsFixtureBusy] = useState(false);

  const actualizar = useActualizarConfiguracion();
  const subirLogo = useSubirLogo();
  const defaultValues = useMemo(() => toFormValues(configuracion), [configuracion]);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    setValue,
    formState: { errors },
  } = useForm<ActualizarConfiguracionInput>({
    resolver: zodResolver(actualizarConfiguracionSchema),
    mode: "onTouched",
    defaultValues,
  });

  const watched = useWatch({ control });
  const valores = useMemo(
    () => mergeWatchedValues(watched, defaultValues),
    [watched, defaultValues],
  );
  const dirty = !sonValoresIguales(valores, defaultValues);
  const contrasteMarca = useMemo(
    () => calcularContrasteMarca(valores.colorPrimario),
    [valores.colorPrimario],
  );

  const tabConError = useMemo<Record<SeccionConfiguracion, boolean>>(() => {
    const flags: Record<SeccionConfiguracion, boolean> = {
      empresa: false,
      marca: false,
      legal: false,
    };
    for (const key of Object.keys(errors) as Array<keyof ActualizarConfiguracionInput>) {
      if (errors[key] && TAB_POR_CAMPO[key]) {
        flags[TAB_POR_CAMPO[key]] = true;
      }
    }
    return flags;
  }, [errors]);

  async function persistirLogo(dataUrl: string, exitoMsg: string, fallbackError: string) {
    setLogoError(null);
    setIsFixtureBusy(Boolean(onSubirLogoOverride));
    try {
      if (onSubirLogoOverride) await onSubirLogoOverride(dataUrl);
      else await subirLogo.mutateAsync({ dataUrl });
      toast.success(exitoMsg);
    } catch (error) {
      const message = error instanceof ApiError ? error.message : fallbackError;
      setLogoError(message);
      toast.error(message);
    } finally {
      setIsFixtureBusy(false);
    }
  }

  async function uploadLogoFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!ALLOWED_LOGO_TYPES.has(file.type)) {
      const msg = "Formato no válido. Usa PNG, JPG, WebP o SVG.";
      setLogoError(msg);
      toast.error(msg);
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      const msg = "El logotipo supera el máximo de 2 MB.";
      setLogoError(msg);
      toast.error(msg);
      return;
    }

    try {
      const dataUrl = await leerArchivoComoDataUrl(file);
      await persistirLogo(
        dataUrl,
        "Logotipo actualizado",
        "No pudimos subir el logotipo. Intenta de nuevo.",
      );
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : "No pudimos leer la imagen seleccionada.";
      setLogoError(msg);
      toast.error(msg);
    }
  }

  async function onSubmit(values: ActualizarConfiguracionInput) {
    setIsFixtureBusy(Boolean(onGuardarOverride));
    try {
      const updated = onGuardarOverride
        ? await onGuardarOverride(values)
        : await actualizar.mutateAsync(values);
      if (typeof document !== "undefined") {
        const contrasteActualizado = calcularContrasteMarca(updated.colorPrimario);
        document.documentElement.style.setProperty("--primary", contrasteActualizado.fondo);
        document.documentElement.style.setProperty(
          "--primary-foreground",
          contrasteActualizado.texto,
        );
        document.documentElement.style.setProperty("--ring", contrasteActualizado.fondo);
      }
      reset(toFormValues(updated));
      toast.success("Configuración guardada");
    } catch (error) {
      if (error instanceof ApiError) {
        let firstErrorTab: SeccionConfiguracion | null = null;
        for (const detail of error.details ?? []) {
          if (detail.path && detail.path in defaultValues) {
            const field = detail.path as FieldPath<ActualizarConfiguracionInput>;
            setError(field, { message: detail.message });
            firstErrorTab ??= TAB_POR_CAMPO[field];
          }
        }
        if (firstErrorTab) setActiveTab(firstErrorTab);
        toast.error(error.message);
        return;
      }
      toast.error(
        "No pudimos guardar la configuración. Revisa tu conexión e intenta de nuevo.",
      );
    } finally {
      setIsFixtureBusy(false);
    }
  }

  function onInvalid(invalidErrors: FieldErrors<ActualizarConfiguracionInput>) {
    const firstKey = Object.keys(invalidErrors)[0] as
      | keyof ActualizarConfiguracionInput
      | undefined;
    if (firstKey && TAB_POR_CAMPO[firstKey]) setActiveTab(TAB_POR_CAMPO[firstKey]);
    toast.error("Revisa los campos resaltados antes de guardar.");
  }

  function setColorPrimario(hex: string) {
    setValue("colorPrimario", hex.toUpperCase(), {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
  }

  const value: ConfiguracionContextValue = {
    state: {
      configuracion,
      valores,
      errors,
      dirty,
      tabConError,
      isSaving: actualizar.isPending || isFixtureBusy,
      isUploadingLogo: subirLogo.isPending || isFixtureBusy,
      logoError,
      activeTab,
      contrasteMarca,
    },
    actions: {
      setActiveTab,
      submitForm: () => {
        void handleSubmit(onSubmit, onInvalid)();
      },
      resetChanges: () => reset(defaultValues),
      uploadLogoFile,
      removeLogo: () =>
        persistirLogo(
          "",
          "Logotipo eliminado",
          "No pudimos quitar el logotipo. Intenta de nuevo.",
        ),
      setColorPrimario,
      restoreDefaultColor: () => setColorPrimario(COLOR_DEFAULT),
      triggerFileInput: () => fileInputRef.current?.click(),
    },
    meta: { baseId, register, control, fileInputRef, defaultValues },
  };

  return <ConfiguracionContext value={value}>{children}</ConfiguracionContext>;
}
