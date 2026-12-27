import { describe, expect, it } from 'vitest';
import {
  cargarConfiguracionApp,
  cargarCuadernoLocal,
  CONFIGURACION_POR_DEFECTO,
  deserializarCuaderno,
  guardarConfiguracionApp,
  guardarCuadernoLocal,
  serializarCuaderno,
} from './almacenLocal';
import { crearCuadernoDemo } from './cuadernoService';

function crearMemoriaStorage(): Storage {
  const mapa = new Map<string, string>();
  return {
    get length() {
      return mapa.size;
    },
    clear() {
      mapa.clear();
    },
    getItem(clave: string) {
      return mapa.get(clave) ?? null;
    },
    key(indice: number) {
      return Array.from(mapa.keys())[indice] ?? null;
    },
    removeItem(clave: string) {
      mapa.delete(clave);
    },
    setItem(clave: string, valor: string) {
      mapa.set(clave, valor);
    },
  };
}

describe('almacenLocal', () => {
  it('serializa y deserializa un cuaderno válido', () => {
    const demo = crearCuadernoDemo();
    const texto = serializarCuaderno(demo);
    const recuperado = deserializarCuaderno(texto);
    expect(recuperado?.id).toBe(demo.id);
    expect(recuperado?.celdas).toHaveLength(demo.celdas.length);
  });

  it('devuelve null cuando el JSON está corrupto o incompleto', () => {
    expect(deserializarCuaderno('{invalido')).toBeNull();
    expect(deserializarCuaderno('{"titulo":"sin id"}')).toBeNull();
  });

  it('guarda y carga desde un Storage inyectado', () => {
    const storage = crearMemoriaStorage();
    const demo = crearCuadernoDemo();
    guardarCuadernoLocal(demo, storage);
    const cargado = cargarCuadernoLocal(storage);
    expect(cargado?.titulo).toBe(demo.titulo);
  });

  it('persiste la escala maxima y normaliza configuraciones inválidas', () => {
    const storage = crearMemoriaStorage();
    guardarConfiguracionApp({ tema: 'pastel-nenufar', escala: 'maxima' }, storage);
    expect(cargarConfiguracionApp(storage)).toEqual({
      tema: 'pastel-nenufar',
      escala: 'maxima',
    });

    storage.setItem('clmim.configuracion.v1', '{"tema":"otro","escala":"gigante"}');
    expect(cargarConfiguracionApp(storage)).toEqual(CONFIGURACION_POR_DEFECTO);
  });
});
