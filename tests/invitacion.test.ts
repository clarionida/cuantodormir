// Regla de la invitación ocasional a donar: 10 cálculos, solo de día,
// y como máximo una vez cada 90 días.
import { describe, expect, it } from 'vitest';
import { mostrarInvitacion } from '../src/lib/invitacion';
import { sitio } from '../src/config/sitio';

const reglas = sitio.donacion;
const dia = (h: number) => new Date(2026, 11, 22, h, 30);
const hace = (dias: number) => dia(15).getTime() - dias * 24 * 60 * 60 * 1000;

describe('Invitación ocasional a donar', () => {
  it('No aparece antes del 10.º cálculo', () => {
    expect(mostrarInvitacion(9, dia(15), null, reglas)).toBe(false);
  });
  it('Aparece en el 10.º cálculo de día', () => {
    expect(mostrarInvitacion(10, dia(15), null, reglas)).toBe(true);
  });
  it('Nunca de noche ni de madrugada', () => {
    expect(mostrarInvitacion(10, dia(21), null, reglas)).toBe(false);
    expect(mostrarInvitacion(10, dia(23), null, reglas)).toBe(false);
    expect(mostrarInvitacion(10, dia(3), null, reglas)).toBe(false);
    expect(mostrarInvitacion(10, dia(7), null, reglas)).toBe(false);
  });
  it('Si el 10.º cálculo fue de noche, aparece en el siguiente de día', () => {
    expect(mostrarInvitacion(11, dia(9), null, reglas)).toBe(true);
  });
  it('Como máximo una vez cada 90 días', () => {
    expect(mostrarInvitacion(30, dia(15), hace(30), reglas)).toBe(false);
    expect(mostrarInvitacion(30, dia(15), hace(89), reglas)).toBe(false);
    expect(mostrarInvitacion(30, dia(15), hace(91), reglas)).toBe(true);
  });
});
