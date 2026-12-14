import type { ConfiguracionApp, Cuaderno } from '../types/cuaderno';

export interface EstadoProyeccionCompartido {
  cuaderno: Cuaderno;
  indiceSlide: number;
  configuracion: ConfiguracionApp;
}

export type UbicacionSimulacion = 'teoria' | 'presentacion' | 'proyector';

const CANAL_PROYECCION = 'clmim-proyeccion-v1';
const CLAVE_ULTIMO_ESTADO = 'clmim.proyeccion.estado.v1';
const duenosSimulacion = new Map<string, UbicacionSimulacion>();

export type MensajeProyeccion =
  | { tipo: 'estado'; payload: EstadoProyeccionCompartido }
  | { tipo: 'solicitar-estado' }
  | { tipo: 'dueno-sim'; celdaId: string; ubicacion: UbicacionSimulacion };

export function publicarEstadoProyeccion(estado: EstadoProyeccionCompartido): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(CLAVE_ULTIMO_ESTADO, JSON.stringify(estado));
    }
    if (typeof BroadcastChannel !== 'undefined') {
      const canal = new BroadcastChannel(CANAL_PROYECCION);
      canal.postMessage({ tipo: 'estado', payload: estado } satisfies MensajeProyeccion);
      canal.close();
    }
  } catch {
    // Entorno sin BroadcastChannel o cuota llena.
  }
}

export function leerUltimoEstadoProyeccion(): EstadoProyeccionCompartido | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const crudo = window.localStorage.getItem(CLAVE_ULTIMO_ESTADO);
    if (!crudo) return null;
    return JSON.parse(crudo) as EstadoProyeccionCompartido;
  } catch {
    return null;
  }
}

export function suscribirProyeccion(
  alRecibirEstado: (estado: EstadoProyeccionCompartido) => void,
  alSolicitarEstado?: () => void,
): () => void {
  if (typeof BroadcastChannel === 'undefined') return () => undefined;
  const canal = new BroadcastChannel(CANAL_PROYECCION);
  canal.onmessage = (evento: MessageEvent<MensajeProyeccion>) => {
    if (evento.data?.tipo === 'estado') alRecibirEstado(evento.data.payload);
    else if (evento.data?.tipo === 'solicitar-estado') alSolicitarEstado?.();
  };
  return () => canal.close();
}

export function solicitarEstadoProyeccion(): void {
  if (typeof BroadcastChannel === 'undefined') return;
  const canal = new BroadcastChannel(CANAL_PROYECCION);
  canal.postMessage({ tipo: 'solicitar-estado' } satisfies MensajeProyeccion);
  canal.close();
}

export function obtenerDuenoSimulacion(celdaId: string): UbicacionSimulacion {
  return duenosSimulacion.get(celdaId) ?? 'teoria';
}

export function reclamarDuenoSimulacion(celdaId: string, ubicacion: UbicacionSimulacion): void {
  duenosSimulacion.set(celdaId, ubicacion);
  if (typeof BroadcastChannel === 'undefined') return;
  const canal = new BroadcastChannel(CANAL_PROYECCION);
  canal.postMessage({ tipo: 'dueno-sim', celdaId, ubicacion } satisfies MensajeProyeccion);
  canal.close();
}

export function suscribirDuenoSimulacion(
  celdaId: string,
  alCambiar: (ubicacion: UbicacionSimulacion) => void,
): () => void {
  if (typeof BroadcastChannel === 'undefined') return () => undefined;
  const canal = new BroadcastChannel(CANAL_PROYECCION);
  canal.onmessage = (evento: MessageEvent<MensajeProyeccion>) => {
    if (evento.data?.tipo === 'dueno-sim' && evento.data.celdaId === celdaId) {
      duenosSimulacion.set(celdaId, evento.data.ubicacion);
      alCambiar(evento.data.ubicacion);
    }
  };
  return () => canal.close();
}

export function limpiarHistorialSimulacion(celdaId: string): void {
  duenosSimulacion.delete(celdaId);
}
