-- =====================================================================
-- Proyecto DWYM - Equipo 04
-- Plataforma de Gestion Deportiva Integral
-- 01 - Creacion de la base de datos y del rol de aplicacion
-- Motor: PostgreSQL 14+
-- =====================================================================
-- Este script se ejecuta UNA sola vez, conectado a la base "postgres":
--     psql -U postgres -f 01_create_database.sql
-- Luego el resto de los scripts se ejecutan sobre "gimnasio_db".
-- =====================================================================

-- Rol de aplicacion (el backend Fastify se conecta con este usuario).
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'gimnasio_app') THEN
        CREATE ROLE gimnasio_app WITH LOGIN PASSWORD 'gimnasio_app';
    END IF;
END
$$;

-- La creacion de la base no puede ir dentro de un bloque DO ni de una
-- transaccion, por eso va como sentencia suelta.
-- Si la base ya existe, PostgreSQL devuelve un error que se puede ignorar.
CREATE DATABASE gimnasio_db
    WITH OWNER      = gimnasio_app
         ENCODING   = 'UTF8'
         TEMPLATE   = template0
         LC_COLLATE = 'es_UY.UTF-8'
         LC_CTYPE   = 'es_UY.UTF-8';

COMMENT ON DATABASE gimnasio_db IS
    'Plataforma de gestion deportiva - DWYM Equipo 04 (UCU Salto, 2026)';

-- Nota: si el servidor no tiene el locale es_UY.UTF-8 instalado, usar:
--   CREATE DATABASE gimnasio_db WITH OWNER = gimnasio_app ENCODING = 'UTF8';
