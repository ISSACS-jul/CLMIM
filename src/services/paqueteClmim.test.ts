import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { actualizarCelda, agregarCelda, crearCuadernoDemo, registrarRecursoMultimedia } from './cuadernoService';
import { exportarCuadernoClmim, importarCuadernoClmim } from './paqueteClmim';

describe('paqueteClmim', () => {
  it('exporta e importa un cuaderno .clmim conservando celdas, simulaciones y recursos', async () => {
    let cuaderno = crearCuadernoDemo();
    cuaderno = agregarCelda(cuaderno, 'imagen');
    const celdaImg = cuaderno.celdas[cuaderno.celdas.length - 1];
    const datosBase64 = btoa('contenido-binario-de-prueba');

    const registro = registrarRecursoMultimedia(cuaderno, {
      nombreArchivo: 'diagrama onda.png',
      mimeType: 'image/png',
      datosBase64,
    });

    cuaderno = actualizarCelda(registro.cuaderno, celdaImg.id, {
      multimedia: {
        archivoId: registro.recurso.id,
        nombreArchivo: registro.recurso.nombreArchivo,
        mimeType: registro.recurso.mimeType,
        urlExterna: '',
        pieDeFoto: 'Esquema de prueba',
      },
    });

    const bytes = await exportarCuadernoClmim(cuaderno);
    expect(bytes.byteLength).toBeGreaterThan(0);

    const importado = await importarCuadernoClmim(bytes);
    expect(importado.titulo).toBe(cuaderno.titulo);
    expect(importado.celdas).toHaveLength(cuaderno.celdas.length);
    expect(importado.recursos).toHaveLength(1);
    expect(importado.recursos[0].datosBase64).toBe(datosBase64);
    expect(importado.recursos[0].mimeType).toBe('image/png');
  });

  it('rechaza un archivo ZIP sin manifest.json válido de CLMIM', async () => {
    const zip = new JSZip();
    zip.file('otro.txt', 'hola');
    const bytes = await zip.generateAsync({ type: 'uint8array' });
    await expect(importarCuadernoClmim(bytes)).rejects.toThrow(/manifest\.json/);
  });
});
