import type { BibliotecaCuadernos, Cuaderno } from '../types/cuaderno';
import { crearCuadernoDemo, crearCuadernoVacio, generarId } from './cuadernoService';

export const GRUPO_POR_DEFECTO = 'General';

export function crearBibliotecaInicial(cuadernoBase?: Cuaderno): BibliotecaCuadernos {
  const inicial = cuadernoBase ?? { ...crearCuadernoDemo(), grupo: 'Física' };
  const grupo = inicial.grupo?.trim() || GRUPO_POR_DEFECTO;
  return {
    cuadernos: [{ ...inicial, grupo }],
    grupos: Array.from(new Set([GRUPO_POR_DEFECTO, grupo])),
    cuadernoActivoId: inicial.id,
  };
}

export function obtenerGruposUnicos(biblioteca: BibliotecaCuadernos): string[] {
  const conjunto = new Set<string>([GRUPO_POR_DEFECTO, ...biblioteca.grupos]);
  for (const cuaderno of biblioteca.cuadernos) {
    if (cuaderno.grupo?.trim()) {
      conjunto.add(cuaderno.grupo.trim());
    }
  }
  return Array.from(conjunto);
}

export function agregarGrupoABiblioteca(
  biblioteca: BibliotecaCuadernos,
  nombreGrupo: string,
): BibliotecaCuadernos {
  const limpio = nombreGrupo.trim();
  if (!limpio || biblioteca.grupos.includes(limpio)) return biblioteca;
  return { ...biblioteca, grupos: [...biblioteca.grupos, limpio] };
}

export function crearCuadernoEnBiblioteca(
  biblioteca: BibliotecaCuadernos,
  grupo: string = GRUPO_POR_DEFECTO,
): { biblioteca: BibliotecaCuadernos; nuevo: Cuaderno } {
  const nuevo: Cuaderno = { ...crearCuadernoVacio(), grupo: grupo.trim() || GRUPO_POR_DEFECTO };
  return {
    nuevo,
    biblioteca: {
      ...biblioteca,
      cuadernos: [nuevo, ...biblioteca.cuadernos],
      grupos: obtenerGruposUnicos({ ...biblioteca, grupos: [...biblioteca.grupos, nuevo.grupo ?? GRUPO_POR_DEFECTO] }),
      cuadernoActivoId: nuevo.id,
    },
  };
}

export function guardarCuadernoEnBiblioteca(
  biblioteca: BibliotecaCuadernos,
  cuaderno: Cuaderno,
): BibliotecaCuadernos {
  const existe = biblioteca.cuadernos.some((c) => c.id === cuaderno.id);
  const grupo = cuaderno.grupo?.trim() || GRUPO_POR_DEFECTO;
  const normalizado: Cuaderno = { ...cuaderno, grupo };
  const cuadernos = existe
    ? biblioteca.cuadernos.map((c) => (c.id === cuaderno.id ? normalizado : c))
    : [normalizado, ...biblioteca.cuadernos];

  return {
    ...biblioteca,
    cuadernos,
    grupos: obtenerGruposUnicos({ ...biblioteca, cuadernos }),
  };
}

export function eliminarCuadernoDeBiblioteca(
  biblioteca: BibliotecaCuadernos,
  cuadernoId: string,
): BibliotecaCuadernos {
  const restantes = biblioteca.cuadernos.filter((c) => c.id !== cuadernoId);
  const activo = biblioteca.cuadernoActivoId === cuadernoId ? (restantes[0]?.id ?? null) : biblioteca.cuadernoActivoId;
  return {
    ...biblioteca,
    cuadernos: restantes,
    cuadernoActivoId: activo,
  };
}

export function duplicarCuadernoEnBiblioteca(
  biblioteca: BibliotecaCuadernos,
  cuadernoId: string,
): BibliotecaCuadernos {
  const original = biblioteca.cuadernos.find((c) => c.id === cuadernoId);
  if (!original) return biblioteca;
  const copia: Cuaderno = {
    ...original,
    id: generarId('cuaderno'),
    titulo: `${original.titulo} (copia)`,
    fechaActualizacion: new Date().toISOString(),
  };
  return {
    ...biblioteca,
    cuadernos: [copia, ...biblioteca.cuadernos],
  };
}

export function filtrarCuadernos(
  cuadernos: Cuaderno[],
  busqueda: string,
  grupoSeleccionado: string,
): Cuaderno[] {
  const termino = busqueda.trim().toLowerCase();
  return cuadernos.filter((cuaderno) => {
    const grupoActual = cuaderno.grupo?.trim() || GRUPO_POR_DEFECTO;
    if (grupoSeleccionado !== 'TODOS' && grupoActual !== grupoSeleccionado) {
      return false;
    }
    if (!termino) return true;
    return (
      cuaderno.titulo.toLowerCase().includes(termino) ||
      cuaderno.asignatura.toLowerCase().includes(termino) ||
      grupoActual.toLowerCase().includes(termino)
    );
  });
}
