import { describe, expect, it } from 'vitest';
import {
  crearSimulacionPorDefecto,
  evaluarExpresionMatematica,
  generarPuntosSimulacion,
  obtenerExpresionPredefinida,
} from './simulacionService';

describe('simulacionService', () => {
  it('evalúa expresiones aritméticas y funciones trigonométricas de forma segura', () => {
    expect(evaluarExpresionMatematica('2 * x + 3', { x: 4 })).toBe(11);
    expect(evaluarExpresionMatematica('a * x^2 + b', { x: 3, a: 2, b: 1 })).toBe(19);
    const sen = evaluarExpresionMatematica('sin(pi / 2)', {});
    expect(sen).not.toBeNull();
    expect(sen ?? 0).toBeCloseTo(1, 5);
  });

  it('devuelve null ante expresiones inválidas o división por cero', () => {
    expect(evaluarExpresionMatematica('', { x: 1 })).toBeNull();
    expect(evaluarExpresionMatematica('1 / 0', {})).toBeNull();
    expect(evaluarExpresionMatematica('desconocido(x)', { x: 1 })).toBeNull();
    expect(evaluarExpresionMatematica('2 * (x + 1', { x: 1 })).toBeNull();
  });

  it('genera la serie de puntos respetando parámetros sobrescritos', () => {
    const config = crearSimulacionPorDefecto('lineal');
    config.xMin = 0;
    config.xMax = 10;
    config.puntos = 11;
    const puntos = generarPuntosSimulacion(config, { 'p-a': 3, 'p-b': 2 });
    expect(puntos).toHaveLength(11);
    expect(puntos[0]).toEqual([0, 2]);
    expect(puntos[10]).toEqual([10, 32]);
  });

  it('provee expresiones predefinidas para cada tipo de gráfica', () => {
    expect(obtenerExpresionPredefinida('senoidal')).toContain('sin');
    expect(obtenerExpresionPredefinida('parabola')).toContain('x^2');
  });
});
