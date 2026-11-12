-- =====================================================================
-- Proyecto DWYM - Equipo 04
-- Plataforma de Gestion Deportiva Integral
-- 02 - Modelo fisico: tipos, tablas, restricciones, indices y vistas
-- Motor: PostgreSQL 14+
-- =====================================================================
--     psql -U gimnasio_app -d gimnasio_db -f 02_schema.sql
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

SET client_min_messages TO WARNING;

-- ---------------------------------------------------------------------
-- 0. Limpieza (permite re-ejecutar el script desde cero)
-- ---------------------------------------------------------------------
DROP VIEW IF EXISTS vw_progreso_ejercicio       CASCADE;
DROP VIEW IF EXISTS vw_rutinas_activas_socio    CASCADE;
DROP VIEW IF EXISTS vw_estado_socios            CASCADE;

DROP TABLE IF EXISTS progresos_diarios              CASCADE;
DROP TABLE IF EXISTS rutinas_asignadas              CASCADE;
DROP TABLE IF EXISTS rutina_detalle                 CASCADE;
DROP TABLE IF EXISTS rutinas                        CASCADE;
DROP TABLE IF EXISTS ejercicio_musculo_secundario   CASCADE;
DROP TABLE IF EXISTS ejercicios                     CASCADE;
DROP TABLE IF EXISTS metricas_socio                 CASCADE;
DROP TABLE IF EXISTS novedades                      CASCADE;
DROP TABLE IF EXISTS pagos                          CASCADE;
DROP TABLE IF EXISTS membresias                     CASCADE;
DROP TABLE IF EXISTS planes                         CASCADE;
DROP TABLE IF EXISTS password_resets                CASCADE;
DROP TABLE IF EXISTS usuarios_credenciales           CASCADE;
DROP TABLE IF EXISTS usuarios                       CASCADE;

DROP FUNCTION IF EXISTS fn_validar_rol()            CASCADE;

DROP TYPE IF EXISTS metodo_pago                     CASCADE;
DROP TYPE IF EXISTS estado_membresia                CASCADE;
DROP TYPE IF EXISTS estado_usuario                  CASCADE;
DROP TYPE IF EXISTS rol_usuario                     CASCADE;

-- ---------------------------------------------------------------------
-- 1. Dominios enumerados
-- ---------------------------------------------------------------------
CREATE TYPE rol_usuario      AS ENUM ('administrador', 'entrenador', 'socio');
CREATE TYPE estado_usuario   AS ENUM ('activo', 'inactivo');
CREATE TYPE estado_membresia AS ENUM ('activa', 'vencida', 'cancelada');
CREATE TYPE metodo_pago      AS ENUM ('efectivo', 'tarjeta', 'transferencia', 'otro');

-- =====================================================================
-- 2. NUCLEO: USUARIOS
-- =====================================================================

-- USUARIOS: entidad padre de la generalizacion Administrador / Entrenador
-- / Socio. Se resuelve con la estrategia de "tabla unica + discriminador"
-- (columna rol), porque los tres perfiles comparten casi todos los
-- atributos y el login es unico para los tres (HU01).
-- Los campos fecha_nacimiento / altura_cm / objetivo / observaciones son el
-- perfil deportivo del socio (ex-tabla socios_info, ahora unificada aca).
-- Quedan NULL para administradores y entrenadores, y son opcionales incluso
-- para los socios (se completan de a poco desde la ficha del socio).
CREATE TABLE usuarios (
    id_usuario          INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email               VARCHAR(120)    NOT NULL,
    telefono            VARCHAR(30),
    nombre              VARCHAR(60)     NOT NULL,
    apellido            VARCHAR(60)     NOT NULL,
    rol                 rol_usuario     NOT NULL,
    estado              estado_usuario  NOT NULL DEFAULT 'activo',
    fecha_alta          DATE            NOT NULL DEFAULT CURRENT_DATE,
    fecha_nacimiento    DATE,
    altura_cm           NUMERIC(5,2),
    objetivo            VARCHAR(120),
    observaciones       TEXT,
    foto_url            VARCHAR(255),

    CONSTRAINT uq_usuarios_email    UNIQUE (email),
    CONSTRAINT uq_usuarios_telefono UNIQUE (telefono),
    CONSTRAINT ck_usuarios_email    CHECK (email LIKE '%_@_%._%'),
    CONSTRAINT ck_usuarios_nombre   CHECK (length(btrim(nombre))   > 0),
    CONSTRAINT ck_usuarios_apellido CHECK (length(btrim(apellido)) > 0),
    CONSTRAINT ck_usuarios_altura   CHECK (altura_cm IS NULL OR altura_cm BETWEEN 80 AND 260),
    CONSTRAINT ck_usuarios_nac      CHECK (fecha_nacimiento IS NULL OR fecha_nacimiento < CURRENT_DATE)
);



COMMENT ON TABLE  usuarios      IS 'Usuarios del sistema. El rol define el perfil (HU01, HU04-HU08).';
COMMENT ON COLUMN usuarios.rol  IS 'Discriminador de la generalizacion: administrador | entrenador | socio.';
COMMENT ON COLUMN usuarios.estado IS 'La baja es logica: nunca se borra un usuario con historial (HU05, HU08).';
COMMENT ON COLUMN usuarios.fecha_nacimiento IS 'Perfil deportivo del socio (HU17, HU28). NULL para admin/entrenador y opcional para socios.';
COMMENT ON COLUMN usuarios.altura_cm        IS 'Perfil deportivo del socio: altura estable, distinta de las mediciones de metricas_socio.';
COMMENT ON COLUMN usuarios.objetivo         IS 'Perfil deportivo del socio: objetivo de entrenamiento declarado.';
COMMENT ON COLUMN usuarios.observaciones    IS 'Perfil deportivo del socio: notas generales (no confundir con metricas_socio.observaciones).';
COMMENT ON COLUMN usuarios.foto_url IS 'URL publica de la foto de perfil en el bucket de Supabase Storage. NULL si nunca subio una.';

CREATE INDEX ix_usuarios_rol_estado ON usuarios (rol, estado);
CREATE INDEX ix_usuarios_apellido   ON usuarios (lower(apellido), lower(nombre));

-- USUARIOS_CREDENCIALES: password_hash separado de usuarios (1 a 1),
-- para aislar el dato sensible de autenticacion del resto del perfil
-- (menor superficie de exposicion en SELECT * / joins / backups parciales).
CREATE TABLE usuarios_credenciales (
    id_usuario      INT             PRIMARY KEY,
    password_hash   VARCHAR(255)    NOT NULL,

    CONSTRAINT fk_credenciales_usuario
        FOREIGN KEY (id_usuario) REFERENCES usuarios (id_usuario) ON DELETE CASCADE
);

COMMENT ON TABLE usuarios_credenciales IS 'Password hash de cada usuario, separado de usuarios (HU01). Relacion 1 a 1: id_usuario es PK y FK a la vez.';

-- PASSWORD_RESETS: tokens de un solo uso para recuperar la contrasena (HU0X).
-- Se guarda el hash del token y no el token, con el mismo criterio que
-- usuarios_credenciales: si alguien lee la tabla, no puede usar los tokens.
CREATE TABLE password_resets (
    id_reset        SERIAL          PRIMARY KEY,
    id_usuario      INT             NOT NULL,
    token_hash      VARCHAR(255)    NOT NULL,
    expira          TIMESTAMPTZ     NOT NULL,
    usado           TIMESTAMPTZ,
    creado          TIMESTAMPTZ     NOT NULL DEFAULT now(),

    CONSTRAINT fk_reset_usuario
        FOREIGN KEY (id_usuario) REFERENCES usuarios (id_usuario) ON DELETE CASCADE,

    CONSTRAINT uq_reset_token UNIQUE (token_hash)
);

COMMENT ON TABLE  password_resets IS 'Tokens de recuperacion de contrasena. Un solo uso y con vencimiento.';
COMMENT ON COLUMN password_resets.token_hash IS 'SHA-256 del token que viaja en el mail. El token en claro no se guarda.';
COMMENT ON COLUMN password_resets.usado      IS 'Momento en que se uso. NULL = todavia disponible.';

CREATE INDEX ix_reset_usuario ON password_resets (id_usuario);

-- Funcion generica para validar que una FK apunte a un usuario con el rol
-- correcto (por ejemplo, que id_entrenador sea realmente un entrenador).
-- Se usa desde triggers y recibe como argumentos: nombre de la columna y
-- rol esperado.
CREATE FUNCTION fn_validar_rol() RETURNS trigger AS $$
DECLARE
    v_columna   TEXT := TG_ARGV[0];
    v_rol       TEXT := TG_ARGV[1];
    v_id        INT;
    v_rol_real  TEXT;
BEGIN
    EXECUTE format('SELECT ($1).%I', v_columna) INTO v_id USING NEW;

    IF v_id IS NULL THEN
        RETURN NEW;
    END IF;

    SELECT rol::TEXT INTO v_rol_real FROM usuarios WHERE id_usuario = v_id;

    IF v_rol_real IS DISTINCT FROM v_rol THEN
        RAISE EXCEPTION
            'El usuario % referenciado en %.% debe tener rol "%" (tiene "%")',
            v_id, TG_TABLE_NAME, v_columna, v_rol, COALESCE(v_rol_real, 'inexistente');
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION fn_validar_rol() IS
    'Regla de integridad de rol: una FK a usuarios solo acepta el rol esperado.';

-- METRICAS_SOCIO: historial de mediciones. Se separa de los campos de
-- perfil deportivo en usuarios para poder graficar la evolucion del peso
-- en el tiempo (HU17, HU21, HU27); usuarios guarda solo lo que no cambia.
CREATE TABLE metricas_socio (
    id_metrica      INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_socio        INT             NOT NULL,
    id_entrenador   INT,
    fecha           DATE            NOT NULL DEFAULT CURRENT_DATE,
    peso_kg         NUMERIC(5,2),
    altura_cm       NUMERIC(5,2),
    observaciones   TEXT,

    CONSTRAINT fk_metricas_socio
        FOREIGN KEY (id_socio) REFERENCES usuarios (id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_metricas_entrenador
        FOREIGN KEY (id_entrenador) REFERENCES usuarios (id_usuario) ON DELETE SET NULL,
    CONSTRAINT uq_metricas_socio_fecha UNIQUE (id_socio, fecha),
    CONSTRAINT ck_metricas_peso   CHECK (peso_kg   IS NULL OR peso_kg   BETWEEN 20 AND 400),
    CONSTRAINT ck_metricas_altura CHECK (altura_cm IS NULL OR altura_cm BETWEEN 80 AND 260),
    CONSTRAINT ck_metricas_fecha  CHECK (fecha <= CURRENT_DATE)
);

COMMENT ON TABLE metricas_socio IS 'Historial de peso, altura y observaciones registradas por el entrenador (HU17, HU21, HU27).';

CREATE INDEX ix_metricas_socio_fecha ON metricas_socio (id_socio, fecha DESC);

CREATE TRIGGER tr_metricas_rol_socio
    BEFORE INSERT OR UPDATE ON metricas_socio
    FOR EACH ROW EXECUTE FUNCTION fn_validar_rol('id_socio', 'socio');
CREATE TRIGGER tr_metricas_rol_entrenador
    BEFORE INSERT OR UPDATE ON metricas_socio
    FOR EACH ROW EXECUTE FUNCTION fn_validar_rol('id_entrenador', 'entrenador');

-- =====================================================================
-- 3. ADMINISTRACION: PLANES, MEMBRESIAS, PAGOS, NOVEDADES
-- =====================================================================

CREATE TABLE planes (
    id_plan         INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre          VARCHAR(60)     NOT NULL,
    descripcion     TEXT,
    precio          NUMERIC(10,2)   NOT NULL,
    dias_duracion   INT             NOT NULL,
    activo          BOOLEAN         NOT NULL DEFAULT TRUE,

    CONSTRAINT uq_planes_nombre  UNIQUE (nombre),
    CONSTRAINT ck_planes_precio  CHECK (precio >= 0),
    CONSTRAINT ck_planes_dias    CHECK (dias_duracion > 0)
);

COMMENT ON TABLE planes IS 'Catalogo de planes y promociones comerciales (HU09).';

-- MEMBRESIAS: relaciona al socio con el plan contratado.
-- Se guarda el historial completo, pero un socio puede tener como maximo
-- UNA membresia activa a la vez (indice unico parcial mas abajo).
CREATE TABLE membresias (
    id_membresia        INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_socio            INT                 NOT NULL,
    id_plan             INT                 NOT NULL,
    fecha_inicio        DATE                NOT NULL DEFAULT CURRENT_DATE,
    fecha_vencimiento   DATE                NOT NULL,
    precio_acordado     NUMERIC(10,2)       NOT NULL,
    estado              estado_membresia    NOT NULL DEFAULT 'activa',

    CONSTRAINT fk_membresias_socio
        FOREIGN KEY (id_socio) REFERENCES usuarios (id_usuario) ON DELETE RESTRICT,
    CONSTRAINT fk_membresias_plan
        FOREIGN KEY (id_plan)  REFERENCES planes   (id_plan)    ON DELETE RESTRICT,
    CONSTRAINT ck_membresias_fechas CHECK (fecha_vencimiento > fecha_inicio),
    CONSTRAINT ck_membresias_precio CHECK (precio_acordado >= 0)
);

COMMENT ON TABLE  membresias                 IS 'Contratacion de un plan por parte de un socio (HU10, HU22).';
COMMENT ON COLUMN membresias.precio_acordado IS 'Copia del precio del plan al momento de contratar: preserva el historico si el plan cambia de precio.';

-- Un socio no puede tener dos membresias activas simultaneamente.
CREATE UNIQUE INDEX uq_membresia_activa_por_socio
    ON membresias (id_socio) WHERE estado = 'activa';

CREATE INDEX ix_membresias_vencimiento ON membresias (fecha_vencimiento) WHERE estado = 'activa';

CREATE TRIGGER tr_membresias_rol_socio
    BEFORE INSERT OR UPDATE ON membresias
    FOR EACH ROW EXECUTE FUNCTION fn_validar_rol('id_socio', 'socio');

CREATE TABLE pagos (
    id_pago         INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_membresia    INT             NOT NULL,
    id_registrador  INT,
    monto_pagado    NUMERIC(10,2)   NOT NULL,
    fecha_pago      DATE            NOT NULL DEFAULT CURRENT_DATE,
    metodo          metodo_pago     NOT NULL DEFAULT 'efectivo',
    comentarios     TEXT,

    CONSTRAINT fk_pagos_membresia
        FOREIGN KEY (id_membresia)   REFERENCES membresias (id_membresia) ON DELETE CASCADE,
    CONSTRAINT fk_pagos_registrador
        FOREIGN KEY (id_registrador) REFERENCES usuarios   (id_usuario)   ON DELETE SET NULL,
    CONSTRAINT ck_pagos_monto CHECK (monto_pagado > 0),
    CONSTRAINT ck_pagos_fecha CHECK (fecha_pago <= CURRENT_DATE)
);

COMMENT ON TABLE  pagos             IS 'Pagos registrados contra una membresia (HU11, HU12, HU22).';
COMMENT ON COLUMN pagos.comentarios IS 'Notas del administrador sobre la transaccion (HU12).';

CREATE INDEX ix_pagos_membresia ON pagos (id_membresia, fecha_pago DESC);

CREATE TRIGGER tr_pagos_rol_registrador
    BEFORE INSERT OR UPDATE ON pagos
    FOR EACH ROW EXECUTE FUNCTION fn_validar_rol('id_registrador', 'administrador');

CREATE TABLE novedades (
    id_novedad          INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_autor            INT             NOT NULL,
    titulo              VARCHAR(150)    NOT NULL,
    contenido           TEXT            NOT NULL,
    imagen_url          VARCHAR(255), 
    fecha_publicacion   TIMESTAMPTZ     NOT NULL DEFAULT now(),
    publicada           BOOLEAN         NOT NULL DEFAULT TRUE,

    CONSTRAINT fk_novedades_autor
        FOREIGN KEY (id_autor) REFERENCES usuarios (id_usuario) ON DELETE RESTRICT,
    CONSTRAINT ck_novedades_titulo CHECK (length(btrim(titulo)) > 0)
);

COMMENT ON TABLE novedades IS 'Comunicados del centro deportivo publicados por el administrador (HU14, HU15).';
COMMENT ON COLUMN novedades.imagen_url IS 'Ruta o URL de la imagen de portada. NULL si la novedad no tiene foto.';

CREATE INDEX ix_novedades_fecha ON novedades (fecha_publicacion DESC) WHERE publicada;

CREATE TRIGGER tr_novedades_rol_autor
    BEFORE INSERT OR UPDATE ON novedades
    FOR EACH ROW EXECUTE FUNCTION fn_validar_rol('id_autor', 'administrador');

-- =====================================================================
-- 4. DEPORTIVO: EJERCICIOS, RUTINAS, ASIGNACIONES, PROGRESO
-- =====================================================================

-- EJERCICIOS: catalogo importado del dataset externo
-- https://github.com/hasaneyldrm/exercises-dataset
-- La PK conserva el id del dataset (cadena de 4 digitos, ej. '0001')
-- para poder re-sincronizar el catalogo sin romper las referencias.
CREATE TABLE ejercicios (
    id_ejercicio        CHAR(4)         PRIMARY KEY,
    nombre              VARCHAR(150)    NOT NULL,
    parte_cuerpo        VARCHAR(40)     NOT NULL,
    musculo_objetivo    VARCHAR(60)     NOT NULL,
    grupo_muscular      VARCHAR(60),
    equipamiento        VARCHAR(60)     NOT NULL,
    instrucciones_es    TEXT,
    instrucciones_en    TEXT,
    imagen_url          VARCHAR(255),
    gif_url             VARCHAR(255),
    atribucion          VARCHAR(255),

    CONSTRAINT ck_ejercicios_id     CHECK (id_ejercicio ~ '^[0-9]{4}$'),
    CONSTRAINT ck_ejercicios_nombre CHECK (length(btrim(nombre)) > 0)
);

COMMENT ON TABLE  ejercicios              IS 'Catalogo de ejercicios importado del dataset externo (1324 registros).';
COMMENT ON COLUMN ejercicios.id_ejercicio IS 'Id original del dataset ("0001"). Se conserva para sincronizar.';

CREATE INDEX ix_ejercicios_parte    ON ejercicios (parte_cuerpo);
CREATE INDEX ix_ejercicios_musculo  ON ejercicios (musculo_objetivo);
CREATE INDEX ix_ejercicios_equipo   ON ejercicios (equipamiento);
CREATE INDEX ix_ejercicios_nombre   ON ejercicios (lower(nombre));

-- Multivalorado "musculos secundarios" normalizado en 1FN.
CREATE TABLE ejercicio_musculo_secundario (
    id_ejercicio    CHAR(4)     NOT NULL,
    musculo         VARCHAR(60) NOT NULL,

    CONSTRAINT pk_ejercicio_musculo PRIMARY KEY (id_ejercicio, musculo),
    CONSTRAINT fk_ems_ejercicio
        FOREIGN KEY (id_ejercicio) REFERENCES ejercicios (id_ejercicio) ON DELETE CASCADE
);

COMMENT ON TABLE ejercicio_musculo_secundario IS 'Atributo multivaluado del ejercicio, normalizado en su propia tabla (1FN).';

CREATE INDEX ix_ems_musculo ON ejercicio_musculo_secundario (musculo);

-- RUTINAS: plantillas creadas por el entrenador (HU18).
CREATE TABLE rutinas (
    id_rutina       INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_entrenador   INT             NOT NULL,
    nombre          VARCHAR(100)    NOT NULL,
    descripcion     TEXT,
    es_plantilla    BOOLEAN         NOT NULL DEFAULT TRUE,
    fecha_creacion  TIMESTAMPTZ     NOT NULL DEFAULT now(),

    CONSTRAINT fk_rutinas_entrenador
        FOREIGN KEY (id_entrenador) REFERENCES usuarios (id_usuario) ON DELETE RESTRICT,
    CONSTRAINT uq_rutinas_entrenador_nombre UNIQUE (id_entrenador, nombre),
    CONSTRAINT ck_rutinas_nombre CHECK (length(btrim(nombre)) > 0)
);

COMMENT ON TABLE rutinas IS 'Rutinas / plantillas de entrenamiento creadas por un entrenador (HU18).';

CREATE TRIGGER tr_rutinas_rol_entrenador
    BEFORE INSERT OR UPDATE ON rutinas
    FOR EACH ROW EXECUTE FUNCTION fn_validar_rol('id_entrenador', 'entrenador');

-- RUTINA_DETALLE: resuelve la relacion N:M entre RUTINAS y EJERCICIOS,
-- con atributos propios (series, repeticiones, orden, dia).
CREATE TABLE rutina_detalle (
    id_detalle          INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_rutina           INT         NOT NULL,
    id_ejercicio        CHAR(4)     NOT NULL,
    dia_semana          SMALLINT    NOT NULL DEFAULT 1,
    orden               SMALLINT    NOT NULL,
    series              SMALLINT    NOT NULL DEFAULT 3,
    repeticiones        VARCHAR(20) NOT NULL DEFAULT '10',
    descanso_segundos   SMALLINT,
    observaciones       TEXT,

    CONSTRAINT fk_detalle_rutina
        FOREIGN KEY (id_rutina)    REFERENCES rutinas    (id_rutina)    ON DELETE CASCADE,
    CONSTRAINT fk_detalle_ejercicio
        FOREIGN KEY (id_ejercicio) REFERENCES ejercicios (id_ejercicio) ON DELETE RESTRICT,
    CONSTRAINT uq_detalle_orden   UNIQUE (id_rutina, dia_semana, orden),
    CONSTRAINT ck_detalle_dia     CHECK (dia_semana BETWEEN 1 AND 7),
    CONSTRAINT ck_detalle_orden   CHECK (orden > 0),
    CONSTRAINT ck_detalle_series  CHECK (series > 0),
    CONSTRAINT ck_detalle_descanso CHECK (descanso_segundos IS NULL OR descanso_segundos >= 0)
);

COMMENT ON TABLE  rutina_detalle              IS 'Ejercicios que componen una rutina, con series y repeticiones (HU18, HU23).';
COMMENT ON COLUMN rutina_detalle.repeticiones IS 'Texto porque admite rangos ("8-12") o "al fallo".';
COMMENT ON COLUMN rutina_detalle.dia_semana   IS '1=lunes ... 7=domingo. Permite rutinas diarias o semanales.';

CREATE INDEX ix_detalle_rutina    ON rutina_detalle (id_rutina, dia_semana, orden);
CREATE INDEX ix_detalle_ejercicio ON rutina_detalle (id_ejercicio);

-- RUTINAS_ASIGNADAS: instancia de una rutina asignada a un socio (HU19, HU20).
CREATE TABLE rutinas_asignadas (
    id_asignacion       INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_rutina           INT     NOT NULL,
    id_socio            INT     NOT NULL,
    id_entrenador       INT     NOT NULL,
    fecha_asignacion    DATE    NOT NULL DEFAULT CURRENT_DATE,
    fecha_fin           DATE,
    activa              BOOLEAN NOT NULL DEFAULT TRUE,

    CONSTRAINT fk_asignadas_rutina
        FOREIGN KEY (id_rutina)     REFERENCES rutinas  (id_rutina)  ON DELETE RESTRICT,
    CONSTRAINT fk_asignadas_socio
        FOREIGN KEY (id_socio)      REFERENCES usuarios (id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_asignadas_entrenador
        FOREIGN KEY (id_entrenador) REFERENCES usuarios (id_usuario) ON DELETE RESTRICT,
    CONSTRAINT ck_asignadas_fechas CHECK (fecha_fin IS NULL OR fecha_fin >= fecha_asignacion)
);

COMMENT ON TABLE rutinas_asignadas IS 'Asignacion de una rutina a un socio por parte de un entrenador (HU19, HU20, HU23).';

-- La misma rutina no puede estar asignada dos veces al mismo socio en
-- simultaneo (si se puede volver a asignar despues de desactivarla).
CREATE UNIQUE INDEX uq_asignacion_activa
    ON rutinas_asignadas (id_socio, id_rutina) WHERE activa;

CREATE INDEX ix_asignadas_socio ON rutinas_asignadas (id_socio) WHERE activa;

CREATE TRIGGER tr_asignadas_rol_socio
    BEFORE INSERT OR UPDATE ON rutinas_asignadas
    FOR EACH ROW EXECUTE FUNCTION fn_validar_rol('id_socio', 'socio');
CREATE TRIGGER tr_asignadas_rol_entrenador
    BEFORE INSERT OR UPDATE ON rutinas_asignadas
    FOR EACH ROW EXECUTE FUNCTION fn_validar_rol('id_entrenador', 'entrenador');

-- PROGRESOS_DIARIOS: lo que el socio efectivamente levanto (HU24, HU27).
CREATE TABLE progresos_diarios (
    id_progreso     INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_asignacion   INT             NOT NULL,
    id_ejercicio    CHAR(4)         NOT NULL,
    fecha           DATE            NOT NULL DEFAULT CURRENT_DATE,
    serie           SMALLINT        NOT NULL DEFAULT 1,
    repeticiones    SMALLINT        NOT NULL,
    peso_levantado  NUMERIC(6,2),

    CONSTRAINT fk_progreso_asignacion
        FOREIGN KEY (id_asignacion) REFERENCES rutinas_asignadas (id_asignacion) ON DELETE CASCADE,
    CONSTRAINT fk_progreso_ejercicio
        FOREIGN KEY (id_ejercicio)  REFERENCES ejercicios         (id_ejercicio) ON DELETE RESTRICT,
    CONSTRAINT uq_progreso UNIQUE (id_asignacion, id_ejercicio, fecha, serie),
    CONSTRAINT ck_progreso_serie CHECK (serie > 0),
    CONSTRAINT ck_progreso_reps  CHECK (repeticiones >= 0),
    CONSTRAINT ck_progreso_peso  CHECK (peso_levantado IS NULL OR peso_levantado >= 0),
    CONSTRAINT ck_progreso_fecha CHECK (fecha <= CURRENT_DATE)
);

COMMENT ON TABLE progresos_diarios IS 'Registro diario de series, repeticiones y peso levantado por el socio (HU24, HU27).';

CREATE INDEX ix_progreso_fecha     ON progresos_diarios (fecha DESC);
CREATE INDEX ix_progreso_ejercicio ON progresos_diarios (id_ejercicio, fecha DESC);

-- =====================================================================
-- 5. VISTAS DE APOYO
-- =====================================================================

-- Estado de cuenta de cada socio: "Al dia" / "Moroso" (HU13, HU22).
CREATE VIEW vw_estado_socios AS
SELECT  u.id_usuario                AS id_socio,
        u.nombre,
        u.apellido,
        u.email,
        u.estado                    AS estado_usuario,
        p.nombre                    AS plan,
        m.id_membresia,
        m.fecha_inicio,
        m.fecha_vencimiento,
        m.precio_acordado,
        COALESCE(SUM(pg.monto_pagado), 0)                       AS total_pagado,
        m.precio_acordado - COALESCE(SUM(pg.monto_pagado), 0)   AS saldo_pendiente,
        CASE
            WHEN m.id_membresia IS NULL                                     THEN 'Sin membresia'
            WHEN m.fecha_vencimiento < CURRENT_DATE                         THEN 'Moroso'
            WHEN COALESCE(SUM(pg.monto_pagado), 0) < m.precio_acordado      THEN 'Moroso'
            ELSE 'Al dia'
        END AS situacion
FROM        usuarios    u
LEFT JOIN   membresias  m  ON m.id_socio = u.id_usuario AND m.estado = 'activa'
LEFT JOIN   planes      p  ON p.id_plan  = m.id_plan
LEFT JOIN   pagos       pg ON pg.id_membresia = m.id_membresia
WHERE u.rol = 'socio'
GROUP BY u.id_usuario, u.nombre, u.apellido, u.email, u.estado,
         p.nombre, m.id_membresia, m.fecha_inicio, m.fecha_vencimiento, m.precio_acordado;

COMMENT ON VIEW vw_estado_socios IS 'Situacion de cuenta por socio: usada para el filtro Al dia / Moroso (HU13).';

-- Rutina del dia de cada socio (HU23).
CREATE VIEW vw_rutinas_activas_socio AS
SELECT  ra.id_socio,
        ra.id_asignacion,
        r.id_rutina,
        r.nombre            AS rutina,
        rd.dia_semana,
        rd.orden,
        e.id_ejercicio,
        e.nombre            AS ejercicio,
        e.parte_cuerpo,
        e.equipamiento,
        e.gif_url,
        rd.series,
        rd.repeticiones,
        rd.descanso_segundos,
        rd.observaciones
FROM        rutinas_asignadas ra
JOIN        rutinas           r  ON r.id_rutina    = ra.id_rutina
JOIN        rutina_detalle    rd ON rd.id_rutina   = r.id_rutina
JOIN        ejercicios        e  ON e.id_ejercicio = rd.id_ejercicio
WHERE ra.activa;

COMMENT ON VIEW vw_rutinas_activas_socio IS 'Ejercicios que le tocan a cada socio segun sus rutinas activas (HU23).';

-- Evolucion de carga por ejercicio (HU21, HU27).
CREATE VIEW vw_progreso_ejercicio AS
SELECT  ra.id_socio,
        pd.id_ejercicio,
        e.nombre                AS ejercicio,
        pd.fecha,
        SUM(pd.repeticiones)                        AS repeticiones_totales,
        MAX(pd.peso_levantado)                      AS peso_maximo,
        ROUND(AVG(pd.peso_levantado), 2)            AS peso_promedio,
        SUM(pd.repeticiones * COALESCE(pd.peso_levantado, 0)) AS volumen_total
FROM        progresos_diarios pd
JOIN        rutinas_asignadas ra ON ra.id_asignacion = pd.id_asignacion
JOIN        ejercicios        e  ON e.id_ejercicio   = pd.id_ejercicio
GROUP BY ra.id_socio, pd.id_ejercicio, e.nombre, pd.fecha;

COMMENT ON VIEW vw_progreso_ejercicio IS 'Serie temporal de carga y volumen por socio y ejercicio (HU21, HU27).';
