// 1 = lunes y 7 = domingo 
export const NOMBRES_DIA = [
  'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo',
] as const;

export function nombreDia(dia: number): string {
  return NOMBRES_DIA[dia - 1] ?? `Día ${dia}`;
}