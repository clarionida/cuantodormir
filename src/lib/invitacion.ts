// Regla de la invitación ocasional a donar. Función pura: no lee ni guarda
// nada; quien la usa le pasa el contador y la fecha de la última invitación.

export interface ReglasInvitacion {
  calculosAntesDeInvitar: number;
  horaDesde: number;
  horaHasta: number;
  diasEntreInvitaciones: number;
}

const DIA = 24 * 60 * 60 * 1000;

/**
 * ¿Se muestra la invitación en este cálculo?
 * @param calculos   cálculos hechos en este dispositivo (incluido el actual)
 * @param ahora      momento actual (hora local del dispositivo)
 * @param ultimaVez  marca de tiempo (ms) de la última invitación, o null
 */
export function mostrarInvitacion(
  calculos: number,
  ahora: Date,
  ultimaVez: number | null,
  reglas: ReglasInvitacion,
): boolean {
  if (calculos < reglas.calculosAntesDeInvitar) return false;
  const hora = ahora.getHours();
  if (hora < reglas.horaDesde || hora >= reglas.horaHasta) return false;
  if (ultimaVez !== null && ahora.getTime() - ultimaVez < reglas.diasEntreInvitaciones * DIA) return false;
  return true;
}
