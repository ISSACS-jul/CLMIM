import type {
  ConfiguracionSimulacion,
  ParametroSimulacion,
  TipoGraficaSimulacion,
} from '../types/cuaderno';
import { obtenerCodigoPlantilla } from './simulacionCodigoService';

interface TokenNumero {
  tipo: 'numero';
  valor: number;
}

interface TokenIdentificador {
  tipo: 'identificador';
  valor: string;
}

interface TokenSimbolo {
  tipo: 'simbolo';
  valor: string;
}

type Token = TokenNumero | TokenIdentificador | TokenSimbolo;

interface EstadoParser {
  tokens: Token[];
  indice: number;
  variables: Record<string, number>;
}

const EXPRESIONES_PREDEFINIDAS: Record<TipoGraficaSimulacion, string> = {
  senoidal: 'a * sin(b * x + c)',
  parabola: 'a * x^2 + b * x + c',
  exponencial: 'a * exp(b * x) + c',
  lineal: 'a * x + b',
  personalizada: 'a * sin(b * x) + c',
};

const CONSTANTES_MATEMATICAS: Record<string, number> = {
  pi: Math.PI,
  e: Math.E,
};

const FUNCIONES_MATEMATICAS: Record<string, (valor: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  abs: Math.abs,
  sqrt: Math.sqrt,
  exp: Math.exp,
  log: Math.log10,
  ln: Math.log,
};

function esDigitoOPunto(caracter: string): boolean {
  return (caracter >= '0' && caracter <= '9') || caracter === '.';
}

function esLetra(caracter: string): boolean {
  return (
    (caracter >= 'a' && caracter <= 'z') ||
    (caracter >= 'A' && caracter <= 'Z') ||
    caracter === '_'
  );
}

function leerMientras(texto: string, inicio: number, predicado: (c: string) => boolean): number {
  let cursor = inicio;
  while (cursor < texto.length && predicado(texto[cursor])) {
    cursor += 1;
  }
  return cursor;
}

function tokenizarExpresion(expresion: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < expresion.length) {
    const ch = expresion[i];
    if (ch === ' ' || ch === '\t' || ch === '\n') {
      i += 1;
      continue;
    }
    if (esDigitoOPunto(ch)) {
      const fin = leerMientras(expresion, i, esDigitoOPunto);
      const numero = Number(expresion.slice(i, fin));
      if (Number.isNaN(numero)) return [];
      tokens.push({ tipo: 'numero', valor: numero });
      i = fin;
      continue;
    }
    if (esLetra(ch)) {
      const fin = leerMientras(expresion, i, (c) => esLetra(c) || (c >= '0' && c <= '9'));
      tokens.push({ tipo: 'identificador', valor: expresion.slice(i, fin).toLowerCase() });
      i = fin;
      continue;
    }
    if ('+-*/^()'.includes(ch)) {
      tokens.push({ tipo: 'simbolo', valor: ch });
      i += 1;
      continue;
    }
    return [];
  }

  return tokens;
}

function verToken(estado: EstadoParser): Token | undefined {
  return estado.tokens[estado.indice];
}

function consumirSimbolo(estado: EstadoParser, esperado: string): boolean {
  const actual = verToken(estado);
  if (actual?.tipo === 'simbolo' && actual.valor === esperado) {
    estado.indice += 1;
    return true;
  }
  return false;
}

function parseIdentificador(estado: EstadoParser, nombre: string): number {
  const funcion = FUNCIONES_MATEMATICAS[nombre];
  if (funcion && consumirSimbolo(estado, '(')) {
    const argumento = parseSumaResta(estado);
    if (!consumirSimbolo(estado, ')')) {
      throw new Error('Falta paréntesis de cierre');
    }
    return funcion(argumento);
  }
  if (Object.prototype.hasOwnProperty.call(estado.variables, nombre)) {
    return estado.variables[nombre];
  }
  if (Object.prototype.hasOwnProperty.call(CONSTANTES_MATEMATICAS, nombre)) {
    return CONSTANTES_MATEMATICAS[nombre];
  }
  throw new Error(`Identificador desconocido: ${nombre}`);
}

function parsePrimario(estado: EstadoParser): number {
  const actual = verToken(estado);
  if (!actual) throw new Error('Expresión incompleta');

  if (actual.tipo === 'numero') {
    estado.indice += 1;
    return actual.valor;
  }
  if (actual.tipo === 'identificador') {
    estado.indice += 1;
    return parseIdentificador(estado, actual.valor);
  }
  if (consumirSimbolo(estado, '(')) {
    const valor = parseSumaResta(estado);
    if (!consumirSimbolo(estado, ')')) {
      throw new Error('Falta paréntesis de cierre');
    }
    return valor;
  }
  throw new Error('Token inesperado');
}

function parseUnario(estado: EstadoParser): number {
  if (consumirSimbolo(estado, '-')) {
    return -parseUnario(estado);
  }
  if (consumirSimbolo(estado, '+')) {
    return parseUnario(estado);
  }
  return parsePrimario(estado);
}

function parsePotencia(estado: EstadoParser): number {
  const base = parseUnario(estado);
  if (consumirSimbolo(estado, '^')) {
    const exponente = parsePotencia(estado);
    return Math.pow(base, exponente);
  }
  return base;
}

function parseMultDiv(estado: EstadoParser): number {
  let acumulado = parsePotencia(estado);
  while (true) {
    if (consumirSimbolo(estado, '*')) {
      acumulado *= parsePotencia(estado);
    } else if (consumirSimbolo(estado, '/')) {
      acumulado /= parsePotencia(estado);
    } else {
      break;
    }
  }
  return acumulado;
}

function parseSumaResta(estado: EstadoParser): number {
  let acumulado = parseMultDiv(estado);
  while (true) {
    if (consumirSimbolo(estado, '+')) {
      acumulado += parseMultDiv(estado);
    } else if (consumirSimbolo(estado, '-')) {
      acumulado -= parseMultDiv(estado);
    } else {
      break;
    }
  }
  return acumulado;
}

export function obtenerExpresionPredefinida(tipo: TipoGraficaSimulacion): string {
  return EXPRESIONES_PREDEFINIDAS[tipo];
}

export function evaluarExpresionMatematica(
  expresion: string,
  variables: Record<string, number>,
): number | null {
  const limpia = expresion.trim();
  if (!limpia) return null;

  const tokens = tokenizarExpresion(limpia);
  if (tokens.length === 0) return null;

  const estado: EstadoParser = { tokens, indice: 0, variables };
  try {
    const resultado = parseSumaResta(estado);
    if (estado.indice !== tokens.length || !Number.isFinite(resultado)) {
      return null;
    }
    return resultado;
  } catch {
    return null;
  }
}

export function construirMapaParametros(
  parametros: ParametroSimulacion[],
  sobrescritos?: Record<string, number>,
): Record<string, number> {
  const mapa: Record<string, number> = {};
  for (const param of parametros) {
    const clave = param.nombre.toLowerCase();
    const personalizado = sobrescritos?.[param.id];
    mapa[clave] = typeof personalizado === 'number' ? personalizado : param.valorInicial;
  }
  return mapa;
}

export function generarPuntosSimulacion(
  config: ConfiguracionSimulacion,
  valoresParametros?: Record<string, number>,
): Array<[number, number]> {
  const totalPuntos = Math.max(10, Math.min(500, Math.round(config.puntos)));
  if (config.xMax <= config.xMin) return [];

  const expresion =
    config.tipoGrafica === 'personalizada'
      ? config.expresion
      : EXPRESIONES_PREDEFINIDAS[config.tipoGrafica];

  const variablesBase = construirMapaParametros(config.parametros, valoresParametros);
  const paso = (config.xMax - config.xMin) / (totalPuntos - 1);
  const puntos: Array<[number, number]> = [];

  for (let i = 0; i < totalPuntos; i += 1) {
    const x = Number((config.xMin + paso * i).toFixed(4));
    const y = evaluarExpresionMatematica(expresion, { ...variablesBase, x });
    if (y !== null) {
      puntos.push([x, Number(y.toFixed(4))]);
    }
  }
  return puntos;
}

export function crearSimulacionPorDefecto(
  tipoGrafica: TipoGraficaSimulacion = 'senoidal',
): ConfiguracionSimulacion {
  return {
    tipoGrafica,
    expresion: EXPRESIONES_PREDEFINIDAS[tipoGrafica],
    ejeXEtiqueta: 'Tiempo t (s)',
    ejeYEtiqueta: 'Elongación y(t)',
    xMin: 0,
    xMax: 12.56,
    puntos: 160,
    parametros: [
      { id: 'p-a', nombre: 'a', etiqueta: 'Amplitud (A)', minimo: 0.2, maximo: 5, paso: 0.1, valorInicial: 2 },
      { id: 'p-b', nombre: 'b', etiqueta: 'Frecuencia angular (ω)', minimo: 0.2, maximo: 5, paso: 0.1, valorInicial: 1.5 },
      { id: 'p-c', nombre: 'c', etiqueta: 'Fase inicial (φ)', minimo: -3.14, maximo: 3.14, paso: 0.1, valorInicial: 0 },
    ],
    modoCodigo: true,
    plantillaCodigo: 'onda-echarts',
    codigo: obtenerCodigoPlantilla('onda-echarts'),
  };
}
