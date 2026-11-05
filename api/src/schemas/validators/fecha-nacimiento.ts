// Issue #33: Validacion de fecha de nacimiento.

// HOTFIX (05/11/2026) PARA DEPLOY EN RENDER.
import fp from "fastify-plugin";

export default fp(async function (fastify, opts) {}, {
  name: "ajv-custom-formats",
});

export const FECHA_NACIMIENTO_FORMAT = "fecha-nacimiento";

const EDAD_MAXIMA_ANIOS = 120;
const EDAD_MINIMA_ANIOS = 6;

export function esFechaNacimientoValida(fechaNacimiento: string): boolean {
  //Esto es lo que hace format:"date" internamente, pero hay que ponerlo de nuevo si creamos un formato nuevo.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaNacimiento)) {
    return false;
  }

  const fecha = new Date(`${fechaNacimiento}T00:00:00Z`);

  if (Number.isNaN(fecha.getTime())) {
    return false;
  }

  //Evitamos desbordes al ser 10 caracteres: ej. "2026-02-30".
  if (fecha.toISOString().slice(0, 10) !== fechaNacimiento) {
    return false;
  }

  const hoy = new Date();
  hoy.setUTCHours(0, 0, 0, 0);

  //No puede ser fecha futura.
  if (fecha > hoy) {
    return false;
  }

  const fechaMinima = new Date(hoy);
  fechaMinima.setUTCFullYear(hoy.getUTCFullYear() - EDAD_MINIMA_ANIOS);

  const fechaMaxima = new Date(hoy);
  fechaMaxima.setUTCFullYear(hoy.getUTCFullYear() - EDAD_MAXIMA_ANIOS);

  if (fecha > fechaMinima || fecha < fechaMaxima) {
    return false;
  }

  return true;
}
//Creamos formato personalizado para agregar al schema. Cuando usabamos format:date solo verificaba que tuviera forma de fehca pero no que fuera una valida. Ajv es uel validador interno de schemas de fastify.
export function registrarFormatoFechaNacimiento(ajv: any): any {
  ajv.addFormat(FECHA_NACIMIENTO_FORMAT, {
    type: "string",
    validate: esFechaNacimientoValida,
  });

  return ajv;
}
