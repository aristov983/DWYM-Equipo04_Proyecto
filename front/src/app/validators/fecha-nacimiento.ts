//validacion de fecha de nacimiento para el front igual a la de la api

const EDAD_MINIMA_ANIOS = 6;
const EDAD_MAXIMA_ANIOS = 120;

export type ErrorValidacion = { kind: string; message: string };

export function validarFechaNacimiento(fecha: string): ErrorValidacion | null {
  if (!fecha) return null;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    return { kind: 'fechaInvalida', message: 'La fecha no es válida.' };
  }

  const nacimiento = new Date(`${fecha}T00:00:00Z`);
  if (isNaN(nacimiento.getTime())) {
    return { kind: 'fechaInvalida', message: 'La fecha no es válida.' };
  }

  // Atrapa fechas con forma correcta pero inexistentes, como 2026-02-30:
  // Date las corre al mes siguiente, asi que el ISO no coincide con el original.
  if (nacimiento.toISOString().slice(0, 10) !== fecha) {
    return { kind: 'fechaInvalida', message: 'La fecha no es válida.' };
  }

  const hoy = new Date();
  hoy.setUTCHours(0, 0, 0, 0);

  if (nacimiento > hoy) {
    return { kind: 'fechaFutura', message: 'La fecha no puede ser futura.' };
  }

  let edad = hoy.getUTCFullYear() - nacimiento.getUTCFullYear();
  const mes = hoy.getUTCMonth() - nacimiento.getUTCMonth();
  if (mes < 0 || (mes === 0 && hoy.getUTCDate() < nacimiento.getUTCDate())) {
    edad--;
  }

  if (edad < EDAD_MINIMA_ANIOS) {
    return {
      kind: 'muyJoven',
      message: `El socio debe tener al menos ${EDAD_MINIMA_ANIOS} años.`,
    };
  }

  if (edad > EDAD_MAXIMA_ANIOS) {
    return { kind: 'muyMayor', message: 'La fecha de nacimiento no es razonable.' };
  }

  return null;
}