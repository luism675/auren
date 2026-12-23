import type { FileStorage, SubidaDirectaStorage } from "@/shared/application/file-storage";
import { BUCKET_POR_DEFECTO } from "./internal-path";
import { LocalFileStorage } from "./local-file-storage";
import { SupabaseFileStorage } from "./supabase-file-storage";

/** Devuelve el adaptador según STORAGE_DRIVER; falla si la configuración está incompleta. */
export function makeFileStorage(): FileStorage & SubidaDirectaStorage {
  const driver = process.env.STORAGE_DRIVER?.trim().toLowerCase() || "local";

  if (driver === "local") {
    return new LocalFileStorage(process.env.LOCAL_STORAGE_DIR?.trim() || "./.uploads");
  }
  if (driver !== "supabase") {
    throw new Error('STORAGE_DRIVER no es válido: usa "local" o "supabase"');
  }

  const url = process.env.SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceRoleKey) {
    const faltantes = [
      !url && "SUPABASE_URL",
      !serviceRoleKey && "SUPABASE_SERVICE_ROLE_KEY",
    ].filter(Boolean);
    throw new Error(`STORAGE_DRIVER=supabase requiere definir: ${faltantes.join(", ")}`);
  }

  const bucket = process.env.SUPABASE_STORAGE_BUCKET?.trim() || BUCKET_POR_DEFECTO;
  return new SupabaseFileStorage({ url, serviceRoleKey, bucket });
}
