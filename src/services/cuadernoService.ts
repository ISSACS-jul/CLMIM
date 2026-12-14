import type {
  CeldaCuaderno,
  Cuaderno,
  RecursoCuaderno,
  TipoCelda,
} from '../types/cuaderno';
import { crearSimulacionPorDefecto } from './simulacionService';

export function generarId(prefijo: string): string {
  const aleatorio = Math.random().toString(36).slice(2, 8);
  return `${prefijo}-${Date.now().toString(36)}-${aleatorio}`;
}

function obtenerMarcaTemporal(): string {
  return new Date().toISOString();
}

export function crearCeldaPorDefecto(tipo: TipoCelda, ordenPresentacion: number): CeldaCuaderno {
  const base: CeldaCuaderno = {
    id: generarId('celda'),
    titulo: '',
    tipo,
    contenidoMarkdown: '',
    seleccionadaParaPresentacion: true,
    ordenPresentacion,
  };

  if (tipo === 'simulacion') {
    base.simulacion = {
      ...crearSimulacionPorDefecto('senoidal'),
      modoCodigo: true,
      codigo: '',
    };
  }
  if (tipo === 'imagen' || tipo === 'video') {
    base.multimedia = {
      archivoId: '',
      nombreArchivo: '',
      mimeType: '',
      urlExterna: '',
      pieDeFoto: '',
    };
  }
  return base;
}

export function crearCuadernoVacio(): Cuaderno {
  return {
    version: 1,
    id: generarId('cuaderno'),
    titulo: 'Nuevo cuaderno de clase',
    asignatura: 'Sin asignatura',
    grupo: 'General',
    autor: 'Docente',
    fechaActualizacion: obtenerMarcaTemporal(),
    celdas: [crearCeldaPorDefecto('teoria', 0)],
    recursos: [],
  };
}

export function crearCuadernoDemo(): Cuaderno {
  return {
    version: 1,
    id: 'cuaderno-demo-mas',
    titulo: 'Movimiento Armónico Simple y Ondas',
    asignatura: 'Física — Bachillerato / Universidad',
    grupo: 'Física',
    autor: 'Docencia CLMIM',
    fechaActualizacion: obtenerMarcaTemporal(),
    celdas: [
      {
        id: 'celda-demo-intro',
        titulo: '1. Definición de Movimiento Armónico Simple',
        tipo: 'teoria',
        contenidoMarkdown:
          '# Movimiento Armónico Simple (MAS)\n\nUn sistema oscila con MAS cuando la fuerza recuperadora es proporcional al desplazamiento respecto al equilibrio:\n\n$$F = -k \\cdot x$$\n\n- **Amplitud ($A$):** desplazamiento máximo.\n- **Frecuencia angular ($\\omega$):** rapidez de oscilación en $\\text{rad/s}$.\n- **Fase inicial ($\\varphi$):** estado inicial en $t = 0$.',
        seleccionadaParaPresentacion: true,
        ordenPresentacion: 0,
      },
      {
        id: 'celda-demo-notas-privadas',
        titulo: 'Notas internas del docente (fuera de presentación)',
        tipo: 'teoria',
        contenidoMarkdown:
          '> Recordatorio de aula: pedir al grupo predecir qué ocurre al duplicar $\\omega$ antes de mover el deslizador en la proyección.',
        seleccionadaParaPresentacion: false,
        ordenPresentacion: 1,
      },
      {
        id: 'celda-demo-sim',
        titulo: '2. Simulación interactiva: y(t) = A · sin(ωt + φ)',
        tipo: 'simulacion',
        contenidoMarkdown:
          'Modifica la amplitud, frecuencia angular y fase para observar el cambio en tiempo real tanto en tu guía como en la presentación.',
        seleccionadaParaPresentacion: true,
        ordenPresentacion: 2,
        simulacion: crearSimulacionPorDefecto('senoidal'),
      },
    ],
    recursos: [],
  };
}

function reindexarOrden(celdas: CeldaCuaderno[]): CeldaCuaderno[] {
  return celdas.map((celda, indice) => ({ ...celda, ordenPresentacion: indice }));
}

function limpiarRecursosHuerfanos(
  celdas: CeldaCuaderno[],
  recursos: RecursoCuaderno[],
): RecursoCuaderno[] {
  const idsUsados = new Set<string>();
  for (const celda of celdas) {
    if (celda.multimedia?.archivoId) {
      idsUsados.add(celda.multimedia.archivoId);
    }
  }
  return recursos.filter((recurso) => idsUsados.has(recurso.id));
}

export function agregarCelda(cuaderno: Cuaderno, tipo: TipoCelda): Cuaderno {
  const nuevaCelda = crearCeldaPorDefecto(tipo, cuaderno.celdas.length);
  return {
    ...cuaderno,
    fechaActualizacion: obtenerMarcaTemporal(),
    celdas: [...cuaderno.celdas, nuevaCelda],
  };
}

export function actualizarCelda(
  cuaderno: Cuaderno,
  celdaId: string,
  cambios: Partial<CeldaCuaderno>,
): Cuaderno {
  const celdas = cuaderno.celdas.map((celda) =>
    celda.id === celdaId ? { ...celda, ...cambios } : celda,
  );
  return {
    ...cuaderno,
    fechaActualizacion: obtenerMarcaTemporal(),
    celdas,
  };
}

export function eliminarCelda(cuaderno: Cuaderno, celdaId: string): Cuaderno {
  const restantes = reindexarOrden(cuaderno.celdas.filter((celda) => celda.id !== celdaId));
  return {
    ...cuaderno,
    fechaActualizacion: obtenerMarcaTemporal(),
    celdas: restantes,
    recursos: limpiarRecursosHuerfanos(restantes, cuaderno.recursos),
  };
}

export function moverCelda(
  cuaderno: Cuaderno,
  celdaId: string,
  direccion: 'arriba' | 'abajo',
): Cuaderno {
  const indice = cuaderno.celdas.findIndex((c) => c.id === celdaId);
  if (indice === -1) return cuaderno;

  const destino = direccion === 'arriba' ? indice - 1 : indice + 1;
  if (destino < 0 || destino >= cuaderno.celdas.length) return cuaderno;

  const copia = [...cuaderno.celdas];
  const [movida] = copia.splice(indice, 1);
  copia.splice(destino, 0, movida);

  return {
    ...cuaderno,
    fechaActualizacion: obtenerMarcaTemporal(),
    celdas: reindexarOrden(copia),
  };
}

export function alternarSeleccionPresentacion(cuaderno: Cuaderno, celdaId: string): Cuaderno {
  const celdas = cuaderno.celdas.map((celda) =>
    celda.id === celdaId
      ? { ...celda, seleccionadaParaPresentacion: !celda.seleccionadaParaPresentacion }
      : celda,
  );
  return {
    ...cuaderno,
    fechaActualizacion: obtenerMarcaTemporal(),
    celdas,
  };
}

export function obtenerCeldasPresentacion(cuaderno: Cuaderno): CeldaCuaderno[] {
  return [...cuaderno.celdas]
    .filter((celda) => celda.seleccionadaParaPresentacion)
    .sort((a, b) => a.ordenPresentacion - b.ordenPresentacion);
}

export function registrarRecursoMultimedia(
  cuaderno: Cuaderno,
  entrada: { nombreArchivo: string; mimeType: string; datosBase64: string },
): { cuaderno: Cuaderno; recurso: RecursoCuaderno } {
  const recurso: RecursoCuaderno = {
    id: generarId('rec'),
    nombreArchivo: entrada.nombreArchivo,
    mimeType: entrada.mimeType,
    datosBase64: entrada.datosBase64,
  };
  return {
    recurso,
    cuaderno: {
      ...cuaderno,
      fechaActualizacion: obtenerMarcaTemporal(),
      recursos: [...cuaderno.recursos, recurso],
    },
  };
}
