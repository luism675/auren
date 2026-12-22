-- Supabase expone el esquema public por su Data API (roles anon y authenticated).
-- La app no la usa: entra por Prisma como dueño de las tablas, así que RLS sin
-- políticas deniega todo a la Data API sin afectarla. No usar FORCE: bloquearía
-- también al dueño. Toda tabla nueva debe activar RLS en su propia migración
-- (lo verifica src/rls-migrations.test.ts).

ALTER TABLE "usuarios" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "sesiones_auth" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "clientes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "sedes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "servicios" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ordenes_servicio" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "evidencias" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "cobros" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "abonos_cobro" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "comprobantes_cobro" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "portal_tokens" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "valoraciones" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "referidos" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "configuracion_empresa" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "registros_auditoria" ENABLE ROW LEVEL SECURITY;

-- En la shadow database de `migrate dev` esta tabla puede no existir.
ALTER TABLE IF EXISTS "_prisma_migrations" ENABLE ROW LEVEL SECURITY;

-- Los roles solo existen en Supabase; en un Postgres normal no se hace nada.
-- ALTER DEFAULT PRIVILEGES afecta a los objetos que cree el rol que migra.
DO $$
DECLARE
  rol text;
BEGIN
  FOR rol IN
    SELECT rolname FROM pg_roles WHERE rolname IN ('anon', 'authenticated')
  LOOP
    EXECUTE format('REVOKE ALL ON ALL TABLES IN SCHEMA public FROM %I', rol);
    EXECUTE format('REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM %I', rol);
    EXECUTE format('REVOKE ALL ON ALL ROUTINES IN SCHEMA public FROM %I', rol);
    EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM %I', rol);
    EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM %I', rol);
    EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON ROUTINES FROM %I', rol);
  END LOOP;
END
$$;
