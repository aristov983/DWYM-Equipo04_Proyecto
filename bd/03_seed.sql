-- =====================================================================
-- Proyecto DWYM - Equipo 04
-- 03 - Datos de prueba
-- Motor: PostgreSQL 14+
-- =====================================================================
--     psql -U gimnasio_app -d gimnasio_db -f 03_seed.sql
--
-- Cubre todas las historias de usuario "Must have" y "Should have":
--   * usuarios de los 3 roles con login (HU01)
--   * socios al dia y morosos (HU13, HU22)
--   * planes, membresias y pagos completos/parciales (HU09-HU12)
--   * novedades publicadas (HU14, HU15)
--   * metricas fisicas historicas (HU17, HU21, HU27)
--   * rutinas, asignaciones y progreso diario (HU18-HU24)
--
-- Todas las contrasenas de prueba son "Gimnasio2026!" hasheadas con
-- bcrypt (mismo hash para todos los usuarios de prueba).
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

BEGIN;

-- Vaciar datos previos sin tocar la estructura.
TRUNCATE TABLE progresos_diarios, rutinas_asignadas, rutina_detalle, rutinas,
               ejercicio_musculo_secundario, ejercicios, metricas_socio,
               novedades, pagos, membresias, planes,
               usuarios_credenciales, usuarios
RESTART IDENTITY CASCADE;

-- ---------------------------------------------------------------------
-- 1. USUARIOS  (1 administrador, 2 entrenadores, 8 socios)
-- ---------------------------------------------------------------------
INSERT INTO usuarios (email, telefono, nombre, apellido, rol, estado, fecha_alta) VALUES
-- Administrador ----------------------------------------------------------
('admin@gimnasio.uy',        '099100100', 'Laura',    'Melnik',    'administrador', 'activo',   '2026-01-05'),
-- Entrenadores -----------------------------------------------------------
('emmanuel@gimnasio.uy',     '099200200', 'Emmanuel', 'Aristov',   'entrenador',    'activo',   '2026-01-10'),
('nicolas@gimnasio.uy',      '099200201', 'Nicolas',  'Diaz',      'entrenador',    'activo',   '2026-01-10'),
-- Socios -----------------------------------------------------------------
('candela@mail.com',         '099300300', 'Candela',  'Carbone',   'socio',         'activo',   '2026-02-01'),
('martin.perez@mail.com',    '099300301', 'Martin',   'Perez',     'socio',         'activo',   '2026-02-03'),
('sofia.rodriguez@mail.com', '099300302', 'Sofia',    'Rodriguez', 'socio',         'activo',   '2026-02-11'),
('lucas.fernandez@mail.com', '099300303', 'Lucas',    'Fernandez', 'socio',         'activo',   '2026-03-02'),
('valentina.gomez@mail.com', '099300304', 'Valentina','Gomez',     'socio',         'activo',   '2026-03-15'),
('diego.silva@mail.com',     '099300305', 'Diego',    'Silva',     'socio',         'activo',   '2026-04-01'),
('camila.rios@mail.com',     '099300306', 'Camila',   'Rios',      'socio',         'activo',   '2026-05-20'),
-- Socio dado de baja (baja logica, HU05) ---------------------------------
('joaquin.mendez@mail.com',  '099300307', 'Joaquin',  'Mendez',    'socio',         'inactivo', '2026-02-20');

-- Credenciales: password_hash vive en su propia tabla (1 a 1 con usuarios).
-- Todas las contrasenas de prueba son "Gimnasio2026!" hasheadas con bcrypt.
INSERT INTO usuarios_credenciales (id_usuario, password_hash)
SELECT id_usuario, crypt('Gimnasio2026!', gen_salt('bf'))
FROM usuarios;

-- ---------------------------------------------------------------------
-- 2. PERFIL DEPORTIVO DE LOS SOCIOS  (columnas unificadas en usuarios)
-- ---------------------------------------------------------------------
UPDATE usuarios u
SET fecha_nacimiento = d.fecha_nacimiento,
    altura_cm         = d.altura_cm,
    objetivo          = d.objetivo,
    observaciones     = d.observaciones
FROM (VALUES
    ('candela@mail.com',         DATE '2004-06-12', 165.0, 'Tonificar y ganar fuerza',   'Sin observaciones.'),
    ('martin.perez@mail.com',    DATE '1996-01-30', 181.5, 'Ganar masa muscular',        'Molestia previa en hombro derecho: evitar press militar con barra.'),
    ('sofia.rodriguez@mail.com', DATE '1999-11-08', 170.0, 'Bajar de peso',              NULL),
    ('lucas.fernandez@mail.com', DATE '2002-04-22', 176.0, 'Mejorar resistencia',        NULL),
    ('valentina.gomez@mail.com', DATE '1993-09-17', 162.5, 'Fuerza en tren inferior',    NULL),
    ('diego.silva@mail.com',     DATE '1988-03-05', 178.0, 'Mantenimiento general',      'Entrena 3 veces por semana.'),
    ('camila.rios@mail.com',     DATE '2001-07-25', 168.0, 'Preparacion para 10K',       NULL),
    ('joaquin.mendez@mail.com',  DATE '1997-12-01', 183.0, 'Ganar masa muscular',        'Suspendio la actividad en junio.')
) AS d(email, fecha_nacimiento, altura_cm, objetivo, observaciones)
WHERE u.email = d.email;

-- ---------------------------------------------------------------------
-- 3. PLANES  (HU09)
-- ---------------------------------------------------------------------
INSERT INTO planes (nombre, descripcion, precio, dias_duracion, activo) VALUES
('Mensual Libre',      'Acceso ilimitado a sala de musculacion y clases grupales.', 1800.00,  30, TRUE),
('Mensual 3 dias',     'Acceso 3 dias por semana a sala de musculacion.',           1300.00,  30, TRUE),
('Trimestral Libre',   'Acceso ilimitado por 3 meses con 10% de descuento.',        4860.00,  90, TRUE),
('Anual Libre',        'Acceso ilimitado por 12 meses con 20% de descuento.',      17280.00, 365, TRUE),
('Promo Estudiante',   'Plan mensual con descuento para estudiantes UCU.',          1100.00,  30, TRUE),
('Pase Diario',        'Acceso por un dia. Plan discontinuado.',                     250.00,   1, FALSE);

-- ---------------------------------------------------------------------
-- 4. MEMBRESIAS  (HU10)
--    Se generan situaciones distintas a proposito para poder probar el
--    filtro "Al dia / Moroso" (HU13).
-- ---------------------------------------------------------------------
INSERT INTO membresias (id_socio, id_plan, fecha_inicio, fecha_vencimiento, precio_acordado, estado)
SELECT u.id_usuario, p.id_plan, d.inicio, d.vencimiento, d.precio, d.estado::estado_membresia
FROM (VALUES
    -- socio                        plan                inicio                              vencimiento                         precio    estado
    ('candela@mail.com',         'Promo Estudiante', CURRENT_DATE - 10,                  CURRENT_DATE + 20,                   1100.00, 'activa'),
    ('martin.perez@mail.com',    'Mensual Libre',    CURRENT_DATE - 5,                   CURRENT_DATE + 25,                   1800.00, 'activa'),
    ('sofia.rodriguez@mail.com', 'Trimestral Libre', CURRENT_DATE - 40,                  CURRENT_DATE + 50,                   4860.00, 'activa'),
    ('lucas.fernandez@mail.com', 'Mensual 3 dias',   CURRENT_DATE - 45,                  CURRENT_DATE - 15,                   1300.00, 'vencida'),
    ('lucas.fernandez@mail.com', 'Mensual 3 dias',   CURRENT_DATE - 12,                  CURRENT_DATE + 18,                   1300.00, 'activa'),
    ('valentina.gomez@mail.com', 'Anual Libre',      CURRENT_DATE - 120,                 CURRENT_DATE + 245,                 17280.00, 'activa'),
    ('diego.silva@mail.com',     'Mensual Libre',    CURRENT_DATE - 38,                  CURRENT_DATE - 8,                    1800.00, 'activa'),
    ('camila.rios@mail.com',     'Mensual Libre',    CURRENT_DATE - 3,                   CURRENT_DATE + 27,                   1800.00, 'activa'),
    ('joaquin.mendez@mail.com',  'Mensual Libre',    CURRENT_DATE - 100,                 CURRENT_DATE - 70,                   1800.00, 'cancelada')
) AS d(email, plan, inicio, vencimiento, precio, estado)
JOIN usuarios u ON u.email   = d.email
JOIN planes   p ON p.nombre  = d.plan;

-- ---------------------------------------------------------------------
-- 5. PAGOS  (HU11, HU12)
--    Candela y Camila: pago completo -> "Al dia".
--    Martin: pago parcial            -> "Moroso" por saldo.
--    Diego: membresia vencida        -> "Moroso" por vencimiento.
-- ---------------------------------------------------------------------
INSERT INTO pagos (id_membresia, id_registrador, monto_pagado, fecha_pago, metodo, comentarios)
SELECT m.id_membresia, adm.id_usuario, d.monto, d.fecha, d.metodo::metodo_pago, d.comentarios
FROM (VALUES
    ('candela@mail.com',         'activa',    1100.00, CURRENT_DATE - 10, 'tarjeta',       'Pago con descuento estudiante UCU.'),
    ('martin.perez@mail.com',    'activa',     900.00, CURRENT_DATE - 5,  'efectivo',      'Abona la mitad, resta el saldo antes de fin de mes.'),
    ('sofia.rodriguez@mail.com', 'activa',    4860.00, CURRENT_DATE - 40, 'transferencia', 'Pago trimestral completo.'),
    ('lucas.fernandez@mail.com', 'vencida',   1300.00, CURRENT_DATE - 45, 'efectivo',      NULL),
    ('lucas.fernandez@mail.com', 'activa',    1300.00, CURRENT_DATE - 12, 'efectivo',      'Renovacion.'),
    ('valentina.gomez@mail.com', 'activa',   17280.00, CURRENT_DATE - 120,'transferencia', 'Plan anual abonado de contado.'),
    ('camila.rios@mail.com',     'activa',    1800.00, CURRENT_DATE - 3,  'tarjeta',       NULL),
    ('joaquin.mendez@mail.com',  'cancelada', 1800.00, CURRENT_DATE - 100,'efectivo',      'Ultimo pago antes de la baja.')
) AS d(email, estado, monto, fecha, metodo, comentarios)
JOIN usuarios   u   ON u.email = d.email
JOIN membresias m   ON m.id_socio = u.id_usuario AND m.estado = d.estado::estado_membresia
JOIN usuarios   adm ON adm.email = 'admin@gimnasio.uy';
-- Nota: Diego Silva no tiene pagos registrados a proposito (moroso).

-- ---------------------------------------------------------------------
-- 6. NOVEDADES  (HU14, HU15)
-- ---------------------------------------------------------------------
INSERT INTO novedades (id_autor, titulo, contenido, fecha_publicacion, publicada, imagen_url)
SELECT a.id_usuario, d.titulo, d.contenido, d.fecha, d.publicada, d.imagen
FROM (VALUES
    ('Nuevos horarios de verano',
     'A partir del lunes el gimnasio abre de 6:00 a 23:00 de lunes a viernes y de 8:00 a 14:00 los sabados.',
     now() - INTERVAL '2 days',  TRUE, '/img/novedades/horarios.jpg'),
    ('Promocion Plan Anual',
     'Contratando el Plan Anual Libre antes de fin de mes obtenes 20% de descuento y dos clases de evaluacion fisica sin costo.',
     now() - INTERVAL '9 days',  TRUE, '/img/novedades/discount.jpg'),
    ('Mantenimiento de cintas',
     'El sector de cardio permanecera cerrado el jueves de 14:00 a 18:00 por mantenimiento preventivo.',
     now() - INTERVAL '20 days', TRUE, '/img/novedades/cintas.jpg'),
    ('Conoce nuestras nuevas maquinas',
     'Sumamos cuatro equipos a la sala de musculacion: prensa inclinada 45 grados, ' ||
     'remo sentado con apoyo pectoral, maquina de gemelos de pie y un rack de ' ||
     'mancuernas hasta 50 kg. Estan en el sector norte, al lado de las poleas. ' ||
     'Si no sabes como usarlas, pedile una demostracion a cualquiera de nuestros entrenadores.',
     now() - INTERVAL '1 day',   TRUE, '/img/novedades/equipment.jpg'),
    ('Clases de funcional los sabados',
     'Arrancamos con funcional en grupo los sabados de 10:00 a 11:00 en la sala 2. ' ||
     'Entran hasta 15 personas por clase y esta incluido en todos los planes. ' ||
     'Los cupos se anotan en recepcion durante la semana.',
     now() - INTERVAL '5 days',  TRUE, '/img/novedades/funcional.jpg'),
    ('Nuevos vestuarios',
     'Terminamos la reforma de los vestuarios: mas lockers, duchas nuevas y ' ||
     'secadores de pelo. Acordate de traer tu candado, los lockers no lo incluyen.',
     now() - INTERVAL '14 days', TRUE, '/img/novedades/vestuarios.jpg'),
    ('Torneo interno de sentadilla',
     'Borrador: definir fecha, categorias y premios antes de publicar.',
     now(),                      FALSE, NULL)
) AS d(titulo, contenido, fecha, publicada, imagen)
JOIN usuarios a ON a.email = 'admin@gimnasio.uy';

-- ---------------------------------------------------------------------
-- 7. EJERCICIOS  (catalogo minimo)
--    Estas filas permiten probar el sistema SIN ejecutar el importador.
--    El script 04_load_exercises.mjs carga los 1324 ejercicios reales del
--    dataset y ACTUALIZA estas filas con el nombre, los musculos y las
--    URLs oficiales (UPSERT por id_ejercicio).
-- ---------------------------------------------------------------------
INSERT INTO ejercicios (id_ejercicio, nombre, parte_cuerpo, musculo_objetivo, grupo_muscular, equipamiento, instrucciones_es, imagen_url, gif_url, atribucion) VALUES
('0001', 'Abdominal 3/4',              'waist',      'abs',         'hip flexors', 'body weight', 'Acostado boca arriba con las rodillas flexionadas, eleva el torso 3/4 del recorrido y baja de forma controlada.', 'images/0001.jpg', 'videos/0001.gif', 'Dato provisorio: se reemplaza al importar el dataset.'),
('0003', 'Bicicleta en el aire',       'waist',      'abs',         'hip flexors', 'body weight', 'Acostado boca arriba, pedalea en el aire llevando el codo hacia la rodilla contraria.',                          'images/0003.jpg', 'videos/0003.gif', 'Dato provisorio: se reemplaza al importar el dataset.'),
('0009', 'Press de banca con barra',   'chest',      'pectorals',   'chest',       'barbell',     'Acostado en el banco, baja la barra al pecho y empuja hasta extender los codos.',                                'images/0009.jpg', 'videos/0009.gif', 'Dato provisorio: se reemplaza al importar el dataset.'),
('0025', 'Curl de biceps con barra',   'upper arms', 'biceps',      'biceps',      'barbell',     'De pie, flexiona los codos elevando la barra sin balancear el torso.',                                          'images/0025.jpg', 'videos/0025.gif', 'Dato provisorio: se reemplaza al importar el dataset.'),
('0032', 'Remo con barra',             'back',       'upper back',  'back',        'barbell',     'Con el torso inclinado, lleva la barra hacia el abdomen juntando las escapulas.',                                'images/0032.jpg', 'videos/0032.gif', 'Dato provisorio: se reemplaza al importar el dataset.'),
('0043', 'Peso muerto con barra',      'upper legs', 'glutes',      'hamstrings',  'barbell',     'Con la espalda recta, levanta la barra extendiendo cadera y rodillas al mismo tiempo.',                          'images/0043.jpg', 'videos/0043.gif', 'Dato provisorio: se reemplaza al importar el dataset.'),
('0047', 'Sentadilla con barra',       'upper legs', 'quads',       'quadriceps',  'barbell',     'Con la barra en la espalda alta, flexiona rodillas y cadera hasta 90 grados y sube.',                           'images/0047.jpg', 'videos/0047.gif', 'Dato provisorio: se reemplaza al importar el dataset.'),
('0060', 'Press militar con barra',    'shoulders',  'delts',       'shoulders',   'barbell',     'De pie, empuja la barra por encima de la cabeza sin arquear la espalda.',                                       'images/0060.jpg', 'videos/0060.gif', 'Dato provisorio: se reemplaza al importar el dataset.'),
('0083', 'Flexiones de brazos',        'chest',      'pectorals',   'chest',       'body weight', 'En posicion de plancha, baja el pecho hasta el suelo y empuja hasta extender los codos.',                         'images/0083.jpg', 'videos/0083.gif', 'Dato provisorio: se reemplaza al importar el dataset.'),
('0121', 'Aperturas con mancuernas',   'chest',      'pectorals',   'chest',       'dumbbell',    'Acostado en el banco, abre los brazos en arco y vuelve juntando las mancuernas.',                                'images/0121.jpg', 'videos/0121.gif', 'Dato provisorio: se reemplaza al importar el dataset.'),
('0192', 'Curl martillo',              'upper arms', 'biceps',      'biceps',      'dumbbell',    'Con agarre neutro, flexiona los codos alternando cada brazo.',                                                  'images/0192.jpg', 'videos/0192.gif', 'Dato provisorio: se reemplaza al importar el dataset.'),
('0285', 'Dominadas',                  'back',       'lats',        'back',        'body weight', 'Colgado de la barra, traccciona hasta pasar el menton por encima de la barra.',                                  'images/0285.jpg', 'videos/0285.gif', 'Dato provisorio: se reemplaza al importar el dataset.'),
('0316', 'Zancadas con mancuernas',    'upper legs', 'quads',       'quadriceps',  'dumbbell',    'Da un paso al frente y flexiona ambas rodillas manteniendo el torso erguido.',                                  'images/0316.jpg', 'videos/0316.gif', 'Dato provisorio: se reemplaza al importar el dataset.'),
('0420', 'Plancha frontal',            'waist',      'abs',         'core',        'body weight', 'Apoya antebrazos y puntas de pie manteniendo el cuerpo alineado.',                                              'images/0420.jpg', 'videos/0420.gif', 'Dato provisorio: se reemplaza al importar el dataset.'),
('0652', 'Prensa de piernas',          'upper legs', 'quads',       'quadriceps',  'leverage machine', 'Sentado en la maquina, empuja la plataforma extendiendo las rodillas sin bloquearlas.',                     'images/0652.jpg', 'videos/0652.gif', 'Dato provisorio: se reemplaza al importar el dataset.'),
('0863', 'Cinta de correr',            'cardio',     'cardiovascular system', 'cardio', 'cardio machine', 'Corre o camina a ritmo constante segun el plan de trabajo.',                                              'images/0863.jpg', 'videos/0863.gif', 'Dato provisorio: se reemplaza al importar el dataset.')
ON CONFLICT (id_ejercicio) DO NOTHING;

INSERT INTO ejercicio_musculo_secundario (id_ejercicio, musculo) VALUES
('0009', 'triceps'), ('0009', 'delts'),
('0032', 'biceps'),  ('0032', 'delts'),
('0043', 'lower back'), ('0043', 'hamstrings'), ('0043', 'traps'),
('0047', 'glutes'),  ('0047', 'hamstrings'), ('0047', 'calves'),
('0060', 'triceps'), ('0060', 'traps'),
('0083', 'triceps'), ('0083', 'abs'),
('0285', 'biceps'),  ('0285', 'upper back'),
('0316', 'glutes'),  ('0316', 'hamstrings'),
('0652', 'glutes'),  ('0652', 'hamstrings')
ON CONFLICT DO NOTHING;

-- ---------------------------------------------------------------------
-- 8. METRICAS DE LOS SOCIOS  (HU17, HU21, HU27)
--    Serie historica para poder graficar la evolucion.
-- ---------------------------------------------------------------------
INSERT INTO metricas_socio (id_socio, id_entrenador, fecha, peso_kg, altura_cm, observaciones)
SELECT s.id_usuario, e.id_usuario, d.fecha, d.peso, d.altura, d.obs
FROM (VALUES
    ('candela@mail.com',         'emmanuel@gimnasio.uy', CURRENT_DATE - 90, 62.5, 165.0, 'Evaluacion inicial.'),
    ('candela@mail.com',         'emmanuel@gimnasio.uy', CURRENT_DATE - 60, 61.8, 165.0, NULL),
    ('candela@mail.com',         'emmanuel@gimnasio.uy', CURRENT_DATE - 30, 61.0, 165.0, 'Buena adherencia al plan.'),
    ('candela@mail.com',         'emmanuel@gimnasio.uy', CURRENT_DATE - 2,  60.4, 165.0, NULL),
    ('martin.perez@mail.com',    'emmanuel@gimnasio.uy', CURRENT_DATE - 75, 78.0, 181.5, 'Molestia en hombro derecho.'),
    ('martin.perez@mail.com',    'emmanuel@gimnasio.uy', CURRENT_DATE - 35, 79.6, 181.5, NULL),
    ('martin.perez@mail.com',    'emmanuel@gimnasio.uy', CURRENT_DATE - 5,  81.2, 181.5, 'Progresa en volumen.'),
    ('sofia.rodriguez@mail.com', 'nicolas@gimnasio.uy',  CURRENT_DATE - 80, 74.0, 170.0, 'Evaluacion inicial.'),
    ('sofia.rodriguez@mail.com', 'nicolas@gimnasio.uy',  CURRENT_DATE - 40, 72.1, 170.0, NULL),
    ('sofia.rodriguez@mail.com', 'nicolas@gimnasio.uy',  CURRENT_DATE - 7,  70.3, 170.0, 'Objetivo de descenso en curso.'),
    ('lucas.fernandez@mail.com', 'nicolas@gimnasio.uy',  CURRENT_DATE - 20, 68.4, 176.0, NULL),
    ('valentina.gomez@mail.com', 'emmanuel@gimnasio.uy', CURRENT_DATE - 25, 64.0, 162.5, NULL),
    ('diego.silva@mail.com',     'nicolas@gimnasio.uy',  CURRENT_DATE - 15, 86.5, 178.0, 'Retomo despues de un mes sin entrenar.'),
    ('camila.rios@mail.com',     'nicolas@gimnasio.uy',  CURRENT_DATE - 1,  58.9, 168.0, 'Evaluacion inicial.')
) AS d(socio, entrenador, fecha, peso, altura, obs)
JOIN usuarios s ON s.email = d.socio
JOIN usuarios e ON e.email = d.entrenador;

-- ---------------------------------------------------------------------
-- 9. RUTINAS  (HU18)
-- ---------------------------------------------------------------------
INSERT INTO rutinas (id_entrenador, nombre, descripcion, es_plantilla)
SELECT e.id_usuario, d.nombre, d.descripcion, d.plantilla
FROM (VALUES
    ('emmanuel@gimnasio.uy', 'Full Body Principiante',   'Rutina de cuerpo completo para socios que recien empiezan. 3 dias por semana.', TRUE),
    ('emmanuel@gimnasio.uy', 'Hipertrofia Torso-Pierna', 'Division torso / pierna orientada a ganancia de masa muscular.',                TRUE),
    ('nicolas@gimnasio.uy',  'Descenso de peso',         'Circuito mixto de fuerza y cardio con descansos cortos.',                       TRUE),
    ('nicolas@gimnasio.uy',  'Fuerza tren inferior',     'Trabajo especifico de piernas y gluteos.',                                      TRUE),
    ('nicolas@gimnasio.uy',  'Plan Candela - Marzo',     'Adaptacion personalizada del full body para Candela.',                          FALSE)
) AS d(entrenador, nombre, descripcion, plantilla)
JOIN usuarios e ON e.email = d.entrenador;

-- ---------------------------------------------------------------------
-- 10. RUTINA_DETALLE  (ejercicios de cada rutina)
-- ---------------------------------------------------------------------
INSERT INTO rutina_detalle (id_rutina, id_ejercicio, dia_semana, orden, series, repeticiones, descanso_segundos, observaciones)
SELECT r.id_rutina, d.ejercicio, d.dia, d.orden, d.series, d.reps, d.descanso, d.obs
FROM (VALUES
    -- Full Body Principiante (dia unico) -------------------------------
    ('Full Body Principiante',   '0047', 1, 1, 3, '10',    90,  'Empezar con barra vacia y sumar peso de a poco.'),
    ('Full Body Principiante',   '0009', 1, 2, 3, '8-10',  90,  NULL),
    ('Full Body Principiante',   '0032', 1, 3, 3, '10-12', 60,  NULL),
    ('Full Body Principiante',   '0083', 1, 4, 3, 'max',   60,  'Si no llega, apoyar rodillas.'),
    ('Full Body Principiante',   '0420', 1, 5, 3, '40 seg',45,  NULL),
    -- Hipertrofia Torso-Pierna: dia 1 torso ----------------------------
    ('Hipertrofia Torso-Pierna', '0009', 1, 1, 4, '8-10',  120, NULL),
    ('Hipertrofia Torso-Pierna', '0032', 1, 2, 4, '8-10',  120, NULL),
    ('Hipertrofia Torso-Pierna', '0060', 1, 3, 3, '10',    90,  'Cuidado con socios con molestia de hombro.'),
    ('Hipertrofia Torso-Pierna', '0025', 1, 4, 3, '12',    60,  NULL),
    -- Hipertrofia Torso-Pierna: dia 3 pierna ---------------------------
    ('Hipertrofia Torso-Pierna', '0047', 3, 1, 4, '8',     150, NULL),
    ('Hipertrofia Torso-Pierna', '0043', 3, 2, 4, '6-8',   150, 'Priorizar tecnica sobre carga.'),
    ('Hipertrofia Torso-Pierna', '0652', 3, 3, 3, '12',    90,  NULL),
    ('Hipertrofia Torso-Pierna', '0316', 3, 4, 3, '10 c/pierna', 60, NULL),
    -- Descenso de peso -------------------------------------------------
    ('Descenso de peso',         '0863', 1, 1, 1, '20 min', 0,  'Ritmo moderado, entrada en calor.'),
    ('Descenso de peso',         '0047', 1, 2, 3, '15',     45, NULL),
    ('Descenso de peso',         '0083', 1, 3, 3, '12',     45, NULL),
    ('Descenso de peso',         '0121', 1, 4, 3, '15',     45, NULL),
    ('Descenso de peso',         '0420', 1, 5, 3, '45 seg', 30, NULL),
    -- Fuerza tren inferior ---------------------------------------------
    ('Fuerza tren inferior',     '0047', 1, 1, 5, '5',      180, 'Serie pesada.'),
    ('Fuerza tren inferior',     '0043', 1, 2, 4, '5',      180, NULL),
    ('Fuerza tren inferior',     '0652', 1, 3, 3, '10',     90,  NULL),
    ('Fuerza tren inferior',     '0316', 1, 4, 3, '12 c/pierna', 60, NULL),
    -- Plan personalizado de Candela ------------------------------------
    ('Plan Candela - Marzo',     '0047', 1, 1, 4, '10',     90,  NULL),
    ('Plan Candela - Marzo',     '0285', 1, 2, 3, 'asistidas', 90, 'Usar banda elastica de asistencia.'),
    ('Plan Candela - Marzo',     '0192', 1, 3, 3, '12',     60,  NULL),
    ('Plan Candela - Marzo',     '0420', 1, 4, 3, '60 seg', 45,  NULL)
) AS d(rutina, ejercicio, dia, orden, series, reps, descanso, obs)
JOIN rutinas r ON r.nombre = d.rutina;

-- ---------------------------------------------------------------------
-- 11. RUTINAS ASIGNADAS  (HU19, HU20, HU23)
-- ---------------------------------------------------------------------
INSERT INTO rutinas_asignadas (id_rutina, id_socio, id_entrenador, fecha_asignacion, fecha_fin, activa)
SELECT r.id_rutina, s.id_usuario, e.id_usuario, d.fecha, d.fin, d.activa
FROM (VALUES
    ('Plan Candela - Marzo',     'candela@mail.com',         'emmanuel@gimnasio.uy', CURRENT_DATE - 28, NULL,              TRUE),
    ('Hipertrofia Torso-Pierna', 'martin.perez@mail.com',    'emmanuel@gimnasio.uy', CURRENT_DATE - 45, NULL,              TRUE),
    ('Descenso de peso',         'sofia.rodriguez@mail.com', 'nicolas@gimnasio.uy',  CURRENT_DATE - 40, NULL,              TRUE),
    ('Full Body Principiante',   'lucas.fernandez@mail.com', 'nicolas@gimnasio.uy',  CURRENT_DATE - 30, NULL,              TRUE),
    ('Fuerza tren inferior',     'valentina.gomez@mail.com', 'emmanuel@gimnasio.uy', CURRENT_DATE - 20, NULL,              TRUE),
    ('Full Body Principiante',   'camila.rios@mail.com',     'nicolas@gimnasio.uy',  CURRENT_DATE - 1,  NULL,              TRUE),
    -- Asignacion desvinculada: Candela empezo con el full body generico (HU20)
    ('Full Body Principiante',   'candela@mail.com',         'emmanuel@gimnasio.uy', CURRENT_DATE - 60, CURRENT_DATE - 28, FALSE),
    -- Socio dado de baja: la asignacion queda inactiva
    ('Full Body Principiante',   'joaquin.mendez@mail.com',  'nicolas@gimnasio.uy',  CURRENT_DATE - 95, CURRENT_DATE - 70, FALSE)
) AS d(rutina, socio, entrenador, fecha, fin, activa)
JOIN rutinas  r ON r.nombre = d.rutina
JOIN usuarios s ON s.email  = d.socio
JOIN usuarios e ON e.email  = d.entrenador;

-- ---------------------------------------------------------------------
-- 12. PROGRESOS DIARIOS  (HU24, HU27)
--     Candela: 4 sesiones de sentadilla con progresion de carga.
--     Martin:  2 sesiones de press de banca.
--     Sofia:   trabajo de circuito sin carga.
-- ---------------------------------------------------------------------
INSERT INTO progresos_diarios (id_asignacion, id_ejercicio, fecha, serie, repeticiones, peso_levantado)
SELECT ra.id_asignacion, d.ejercicio, d.fecha, d.serie, d.reps, d.peso
FROM (VALUES
    -- Candela - sentadilla (progresion visible en el grafico) ----------
    ('candela@mail.com',         '0047', CURRENT_DATE - 21, 1, 10, 30.0),
    ('candela@mail.com',         '0047', CURRENT_DATE - 21, 2, 10, 30.0),
    ('candela@mail.com',         '0047', CURRENT_DATE - 21, 3,  9, 30.0),
    ('candela@mail.com',         '0047', CURRENT_DATE - 14, 1, 10, 32.5),
    ('candela@mail.com',         '0047', CURRENT_DATE - 14, 2, 10, 32.5),
    ('candela@mail.com',         '0047', CURRENT_DATE - 14, 3, 10, 32.5),
    ('candela@mail.com',         '0047', CURRENT_DATE -  7, 1, 10, 35.0),
    ('candela@mail.com',         '0047', CURRENT_DATE -  7, 2, 10, 35.0),
    ('candela@mail.com',         '0047', CURRENT_DATE -  7, 3,  8, 35.0),
    ('candela@mail.com',         '0047', CURRENT_DATE -  2, 1, 10, 37.5),
    ('candela@mail.com',         '0047', CURRENT_DATE -  2, 2,  9, 37.5),
    ('candela@mail.com',         '0192', CURRENT_DATE -  2, 1, 12,  8.0),
    ('candela@mail.com',         '0192', CURRENT_DATE -  2, 2, 12,  8.0),
    ('candela@mail.com',         '0420', CURRENT_DATE -  2, 1,  1, NULL),
    -- Martin - press de banca -----------------------------------------
    ('martin.perez@mail.com',    '0009', CURRENT_DATE - 10, 1, 10, 60.0),
    ('martin.perez@mail.com',    '0009', CURRENT_DATE - 10, 2,  9, 60.0),
    ('martin.perez@mail.com',    '0009', CURRENT_DATE - 10, 3,  8, 60.0),
    ('martin.perez@mail.com',    '0009', CURRENT_DATE -  3, 1, 10, 62.5),
    ('martin.perez@mail.com',    '0009', CURRENT_DATE -  3, 2, 10, 62.5),
    ('martin.perez@mail.com',    '0032', CURRENT_DATE -  3, 1, 10, 50.0),
    ('martin.perez@mail.com',    '0032', CURRENT_DATE -  3, 2, 10, 50.0),
    -- Sofia - circuito -------------------------------------------------
    ('sofia.rodriguez@mail.com', '0863', CURRENT_DATE -  4, 1,  1, NULL),
    ('sofia.rodriguez@mail.com', '0047', CURRENT_DATE -  4, 1, 15, 20.0),
    ('sofia.rodriguez@mail.com', '0047', CURRENT_DATE -  4, 2, 15, 20.0),
    ('sofia.rodriguez@mail.com', '0083', CURRENT_DATE -  4, 1, 12, NULL),
    ('sofia.rodriguez@mail.com', '0121', CURRENT_DATE -  4, 1, 15,  6.0)
) AS d(socio, ejercicio, fecha, serie, reps, peso)
JOIN usuarios          u  ON u.email    = d.socio
JOIN rutinas_asignadas ra ON ra.id_socio = u.id_usuario AND ra.activa;

COMMIT;

-- ---------------------------------------------------------------------
-- Resumen de la carga
-- ---------------------------------------------------------------------
SELECT 'usuarios'          AS tabla, count(*) FROM usuarios
UNION ALL SELECT 'usuarios con perfil deportivo', count(*) FROM usuarios WHERE fecha_nacimiento IS NOT NULL
UNION ALL SELECT 'planes',                       count(*) FROM planes
UNION ALL SELECT 'membresias',                   count(*) FROM membresias
UNION ALL SELECT 'pagos',                        count(*) FROM pagos
UNION ALL SELECT 'novedades',                    count(*) FROM novedades
UNION ALL SELECT 'metricas_socio',               count(*) FROM metricas_socio
UNION ALL SELECT 'ejercicios',                   count(*) FROM ejercicios
UNION ALL SELECT 'ejercicio_musculo_secundario', count(*) FROM ejercicio_musculo_secundario
UNION ALL SELECT 'rutinas',                      count(*) FROM rutinas
UNION ALL SELECT 'rutina_detalle',               count(*) FROM rutina_detalle
UNION ALL SELECT 'rutinas_asignadas',            count(*) FROM rutinas_asignadas
UNION ALL SELECT 'progresos_diarios',            count(*) FROM progresos_diarios
ORDER BY 1;
