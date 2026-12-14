import { describe, expect, it } from 'vitest';
import {
  actualizarCelda,
  agregarCelda,
  alternarSeleccionPresentacion,
  crearCuadernoDemo,
  crearCuadernoVacio,
  eliminarCelda,
  moverCelda,
  obtenerCeldasPresentacion,
  registrarRecursoMultimedia,
} from './cuadernoService';

describe('cuadernoService - creación y presentación', () => {
  it('crea un cuaderno vacío con una celda inicial de teoría', () => {
    const cuaderno = crearCuadernoVacio();
    expect(cuaderno.celdas).toHaveLength(1);
    expect(cuaderno.celdas[0].tipo).toBe('teoria');
    expect(cuaderno.celdas[0].seleccionadaParaPresentacion).toBe(true);
  });

  it('filtra solo las celdas seleccionadas en obtenerCeldasPresentacion', () => {
    const demo = crearCuadernoDemo();
    const presentacion = obtenerCeldasPresentacion(demo);
    expect(demo.celdas.length).toBeGreaterThan(presentacion.length);
    expect(presentacion.every((c) => c.seleccionadaParaPresentacion)).toBe(true);
  });
});

describe('cuadernoService - edición de celdas y recursos', () => {

  it('agrega, alterna selección, reordena y actualiza celdas correctamente', () => {
    let cuaderno = crearCuadernoVacio();
    cuaderno = agregarCelda(cuaderno, 'simulacion');
    expect(cuaderno.celdas).toHaveLength(2);

    const idSegunda = cuaderno.celdas[1].id;
    cuaderno = actualizarCelda(cuaderno, idSegunda, { titulo: 'Onda estacionaria' });
    expect(cuaderno.celdas[1].titulo).toBe('Onda estacionaria');

    cuaderno = moverCelda(cuaderno, idSegunda, 'arriba');
    expect(cuaderno.celdas[0].id).toBe(idSegunda);
    expect(cuaderno.celdas[0].ordenPresentacion).toBe(0);

    cuaderno = alternarSeleccionPresentacion(cuaderno, idSegunda);
    expect(cuaderno.celdas[0].seleccionadaParaPresentacion).toBe(false);
  });

  it('elimina recursos huérfanos cuando se borra la celda que los usa', () => {
    let cuaderno = crearCuadernoVacio();
    cuaderno = agregarCelda(cuaderno, 'imagen');
    const celdaImagen = cuaderno.celdas[1];
    const registro = registrarRecursoMultimedia(cuaderno, {
      nombreArchivo: 'esquema.png',
      mimeType: 'image/png',
      datosBase64: 'AAAA',
    });
    cuaderno = actualizarCelda(registro.cuaderno, celdaImagen.id, {
      multimedia: {
        archivoId: registro.recurso.id,
        nombreArchivo: 'esquema.png',
        mimeType: 'image/png',
        urlExterna: '',
        pieDeFoto: 'Diagrama',
      },
    });

    expect(cuaderno.recursos).toHaveLength(1);
    const trasEliminar = eliminarCelda(cuaderno, celdaImagen.id);
    expect(trasEliminar.recursos).toHaveLength(0);
  });
});
