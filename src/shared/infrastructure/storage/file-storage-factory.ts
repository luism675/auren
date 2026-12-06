import type { FileStorage } from "@/shared/application/file-storage";
import { LocalFileStorage } from "./local-file-storage";
import { SupabaseFileStorage } from "./supabase-file-storage";

/** Devuelve el adaptador de archivos según las variables de entorno configuradas. */
export function makeFileStorage(): FileStorage {
  const driver = process.env.STORAGE_DRIVER?.trim().toLowerCase();
  const url = process.env.SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const bucket = process.env.SUPABASE_STORAGE_BUCKET?.trim() || "evidencias";

  if (driver === "supabase" && url && serviceRoleKey) {
    return new SupabaseFileStorage({ url, serviceRoleKey, bucket });
  }

  return new LocalFileStorage(process.env.LOCAL_STORAGE_DIR?.trim() || "./.uploads");
}
