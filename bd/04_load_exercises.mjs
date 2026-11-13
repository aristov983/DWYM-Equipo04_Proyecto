#!/usr/bin/env node
/**
 * =====================================================================
 * Proyecto DWYM - Equipo 04
 * 04 - Importador del catalogo de ejercicios
 * =====================================================================
 * Carga en la tabla "ejercicios" (y en "ejercicio_musculo_secundario")
 * los 1324 ejercicios del dataset externo:
 *
 *     https://github.com/hasaneyldrm/exercises-dataset
 *
 * Uso:
 *   1) Instalar las dependencias del API desde la raiz:
 *          npm --prefix api ci
 *
 *   2) Conseguir el dataset (una de las dos opciones):
 *          git clone https://github.com/hasaneyldrm/exercises-dataset.git api/exercises-dataset
 *      o descargar data/exercises.json en api/exercises-dataset/data/
 *
 *   3) Ejecutar desde la raiz del proyecto:
 *          node bd/04_load_exercises.mjs --file api/exercises-dataset/data/exercises.json
 *
 *      Tambien se puede bajar el JSON directamente:
 *          node bd/04_load_exercises.mjs --url
 *
 * Conexion: usa DATABASE_URL si esta definida, o las variables estandar
 * PGHOST / PGPORT / PGDATABASE / PGUSER / PGPASSWORD. Por defecto:
 *      postgres://postgres:1234@localhost:5433/gimnasio_db
 *
 * La carga es idempotente (UPSERT por id_ejercicio): se puede volver a
 * correr para re-sincronizar el catalogo sin romper las rutinas ya
 * creadas.
 * =====================================================================
 */

import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { argv, env, exit } from "node:process";

const requireFromApi = createRequire(
  new URL("../api/package.json", import.meta.url),
);
const pg = requireFromApi("pg");

const DATASET_URL =
  "https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/data/exercises.json";

const CONNECTION_STRING =
  env.DATABASE_URL ?? "postgres://postgres:1234@localhost:5433/gimnasio_db";

const LOTE = 200; // filas por INSERT

// ---------------------------------------------------------------------
// Argumentos
// ---------------------------------------------------------------------
function parseArgs() {
  const args = { file: null, url: null, dryRun: false };
  for (let i = 2; i < argv.length; i++) {
    switch (argv[i]) {
      case "--file":
        args.file = argv[++i];
        break;
      case "--url":
        args.url = argv[i + 1]?.startsWith("http") ? argv[++i] : DATASET_URL;
        break;
      case "--dry-run":
        args.dryRun = true;
        break;
      case "--help":
      case "-h":
        console.log(
          "Uso: node 04_load_exercises.mjs [--file ruta/exercises.json] [--url [URL]] [--dry-run]",
        );
        exit(0);
        break;
      default:
        console.error(`Argumento desconocido: ${argv[i]}`);
        exit(1);
    }
  }
  if (!args.file && !args.url) args.url = DATASET_URL;
  return args;
}

// ---------------------------------------------------------------------
// Lectura del dataset
// ---------------------------------------------------------------------
async function cargarDataset({ file, url }) {
  if (file) {
    console.log(`Leyendo dataset desde el archivo: ${file}`);
    return JSON.parse(await readFile(file, "utf8"));
  }
  console.log(`Descargando dataset desde: ${url}`);
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`No se pudo descargar el dataset (HTTP ${res.status})`);
  }
  return res.json();
}

// ---------------------------------------------------------------------
// Normalizacion: del JSON del dataset a las columnas de la tabla
// ---------------------------------------------------------------------
function normalizar(e) {
  const instrucciones = e.instructions ?? {};
  const pasos = e.instruction_steps ?? {};

  // Preferimos los pasos numerados; si no estan, el texto corrido.
  const texto = (lang) => {
    const arr = pasos[lang];
    if (Array.isArray(arr) && arr.length > 0) {
      return arr.map((p, i) => `${i + 1}. ${p}`).join("\n");
    }
    return instrucciones[lang] ?? null;
  };

  return {
    id_ejercicio: String(e.id).padStart(4, "0").slice(0, 4),
    nombre: (e.name ?? "").slice(0, 150),
    parte_cuerpo: (e.body_part ?? e.category ?? "").slice(0, 40),
    musculo_objetivo: (e.target ?? "").slice(0, 60),
    grupo_muscular: e.muscle_group ? e.muscle_group.slice(0, 60) : null,
    equipamiento: (e.equipment ?? "").slice(0, 60),
    instrucciones_es: texto("es"),
    instrucciones_en: texto("en"),
    imagen_url: e.image ? `/${e.image.replace(/^\/+/u, "")}`.slice(0, 255) : null,
    gif_url: e.gif_url ? e.gif_url.slice(0, 255) : null,
    atribucion: e.attribution ? e.attribution.slice(0, 255) : null,
    secundarios: [
      ...new Set(
        (e.secondary_muscles ?? [])
          .filter((m) => typeof m === "string" && m.trim().length > 0)
          .map((m) => m.trim().toLowerCase().slice(0, 60)),
      ),
    ],
  };
}

function validar(fila) {
  const errores = [];
  if (!/^[0-9]{4}$/.test(fila.id_ejercicio)) errores.push("id invalido");
  if (!fila.nombre) errores.push("nombre vacio");
  if (!fila.parte_cuerpo) errores.push("parte_cuerpo vacia");
  if (!fila.musculo_objetivo) errores.push("musculo_objetivo vacio");
  if (!fila.equipamiento) errores.push("equipamiento vacio");
  return errores;
}

// ---------------------------------------------------------------------
// Insercion por lotes
// ---------------------------------------------------------------------
const COLUMNAS = [
  "id_ejercicio",
  "nombre",
  "parte_cuerpo",
  "musculo_objetivo",
  "grupo_muscular",
  "equipamiento",
  "instrucciones_es",
  "instrucciones_en",
  "imagen_url",
  "gif_url",
  "atribucion",
];

async function insertarEjercicios(client, filas) {
  const valores = [];
  const marcadores = filas.map((fila, f) => {
    const base = f * COLUMNAS.length;
    valores.push(...COLUMNAS.map((c) => fila[c]));
    return `(${COLUMNAS.map((_, c) => `$${base + c + 1}`).join(", ")})`;
  });

  await client.query(
    `INSERT INTO ejercicios (${COLUMNAS.join(", ")})
     VALUES ${marcadores.join(", ")}
     ON CONFLICT (id_ejercicio) DO UPDATE SET
        nombre           = EXCLUDED.nombre,
        parte_cuerpo     = EXCLUDED.parte_cuerpo,
        musculo_objetivo = EXCLUDED.musculo_objetivo,
        grupo_muscular   = EXCLUDED.grupo_muscular,
        equipamiento     = EXCLUDED.equipamiento,
        instrucciones_es = EXCLUDED.instrucciones_es,
        instrucciones_en = EXCLUDED.instrucciones_en,
        imagen_url       = EXCLUDED.imagen_url,
        gif_url          = EXCLUDED.gif_url,
        atribucion       = EXCLUDED.atribucion`,
    valores,
  );
}

async function insertarSecundarios(client, pares) {
  if (pares.length === 0) return;
  const valores = [];
  const marcadores = pares.map((p, i) => {
    valores.push(p.id_ejercicio, p.musculo);
    return `($${i * 2 + 1}, $${i * 2 + 2})`;
  });
  await client.query(
    `INSERT INTO ejercicio_musculo_secundario (id_ejercicio, musculo)
     VALUES ${marcadores.join(", ")}
     ON CONFLICT DO NOTHING`,
    valores,
  );
}

function* enLotes(arr, tam) {
  for (let i = 0; i < arr.length; i += tam) yield arr.slice(i, i + tam);
}

// ---------------------------------------------------------------------
// Principal
// ---------------------------------------------------------------------
async function main() {
  const args = parseArgs();
  const crudos = await cargarDataset(args);

  if (!Array.isArray(crudos)) {
    throw new Error("El dataset no es un arreglo de ejercicios.");
  }
  console.log(`Ejercicios encontrados en el dataset: ${crudos.length}`);

  const filas = [];
  const descartados = [];
  const vistos = new Set();

  for (const crudo of crudos) {
    const fila = normalizar(crudo);
    const errores = validar(fila);
    if (errores.length > 0) {
      descartados.push({ id: crudo?.id, errores });
      continue;
    }
    if (vistos.has(fila.id_ejercicio)) {
      descartados.push({ id: fila.id_ejercicio, errores: ["id duplicado"] });
      continue;
    }
    vistos.add(fila.id_ejercicio);
    filas.push(fila);
  }

  const secundarios = filas.flatMap((f) =>
    f.secundarios.map((m) => ({ id_ejercicio: f.id_ejercicio, musculo: m })),
  );

  console.log(`Validos: ${filas.length} | descartados: ${descartados.length}`);
  console.log(`Relaciones ejercicio-musculo secundario: ${secundarios.length}`);
  if (descartados.length > 0) {
    console.log("Descartados (primeros 10):", descartados.slice(0, 10));
  }

  if (args.dryRun) {
    console.log("--dry-run: no se escribe en la base.");
    console.log("Ejemplo de fila normalizada:", {
      ...filas[0],
      instrucciones_es: filas[0]?.instrucciones_es?.slice(0, 80) + "...",
      instrucciones_en: filas[0]?.instrucciones_en?.slice(0, 80) + "...",
    });
    return;
  }

  const client = new pg.Client({ connectionString: CONNECTION_STRING });
  await client.connect();
  console.log("Conectado a la base de datos.");

  try {
    await client.query("BEGIN");

    let n = 0;
    for (const lote of enLotes(filas, LOTE)) {
      await insertarEjercicios(client, lote);
      n += lote.length;
      process.stdout.write(`\r  ejercicios cargados: ${n}/${filas.length}`);
    }
    process.stdout.write("\n");

    // Se reemplaza el multivaluado completo de los ejercicios importados.
    await client.query(
      `DELETE FROM ejercicio_musculo_secundario
        WHERE id_ejercicio = ANY($1::char(4)[])`,
      [filas.map((f) => f.id_ejercicio)],
    );

    let m = 0;
    for (const lote of enLotes(secundarios, LOTE * 2)) {
      await insertarSecundarios(client, lote);
      m += lote.length;
      process.stdout.write(
        `\r  musculos secundarios cargados: ${m}/${secundarios.length}`,
      );
    }
    process.stdout.write("\n");

    await client.query("COMMIT");

    const { rows } = await client.query(`
      SELECT (SELECT count(*) FROM ejercicios)                    AS ejercicios,
             (SELECT count(*) FROM ejercicio_musculo_secundario)  AS musculos_secundarios,
             (SELECT count(DISTINCT parte_cuerpo) FROM ejercicios) AS partes_del_cuerpo,
             (SELECT count(DISTINCT equipamiento) FROM ejercicios) AS tipos_de_equipamiento
    `);
    console.log("Carga finalizada:", rows[0]);
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error("\nError en la importacion:", err.message);
  exit(1);
});
