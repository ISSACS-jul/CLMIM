import JSZip from 'jszip';
import type { Cuaderno, ManifiestoClmim, RecursoCuaderno } from '../types/cuaderno';

interface IndiceRecursoZip {
  id: string;
  nombreArchivo: string;
  mimeType: string;
  rutaZip: string;
}

interface ContenidoCuadernoZip {
  cuadernoSinBinarios: Omit<Cuaderno, 'recursos'>;
  recursosIndice: IndiceRecursoZip[];
}

function sanearNombreArchivo(nombre: string): string {
  return nombre.replace(/[^a-zA-Z0-9._-]/g, '_');
}

function validarEstructuraCuaderno(valor: unknown): valor is ContenidoCuadernoZip {
  if (typeof valor !== 'object' || valor === null) return false;
  const registro = valor as Record<string, unknown>;
  const cuaderno = registro.cuadernoSinBinarios as Record<string, unknown> | undefined;
  return (
    typeof cuaderno === 'object' &&
    cuaderno !== null &&
    typeof cuaderno.id === 'string' &&
    typeof cuaderno.titulo === 'string' &&
    Array.isArray(cuaderno.celdas) &&
    Array.isArray(registro.recursosIndice)
  );
}

export async function exportarCuadernoClmim(cuaderno: Cuaderno): Promise<Uint8Array> {
  const zip = new JSZip();
  const recursosIndice: IndiceRecursoZip[] = [];

  for (const recurso of cuaderno.recursos) {
    const rutaZip = `assets/${recurso.id}_${sanearNombreArchivo(recurso.nombreArchivo)}`;
    zip.file(rutaZip, recurso.datosBase64, { base64: true });
    recursosIndice.push({
      id: recurso.id,
      nombreArchivo: recurso.nombreArchivo,
      mimeType: recurso.mimeType,
      rutaZip,
    });
  }

  const { recursos: _recursosOmitidos, ...cuadernoSinBinarios } = cuaderno;
  void _recursosOmitidos;

  const contenidoCuaderno: ContenidoCuadernoZip = {
    cuadernoSinBinarios,
    recursosIndice,
  };

  const manifiesto: ManifiestoClmim = {
    formato: 'clmim',
    versionFormato: 1,
    exportadoEn: new Date().toISOString(),
    titulo: cuaderno.titulo,
    asignatura: cuaderno.asignatura,
    autor: cuaderno.autor,
    totalCeldas: cuaderno.celdas.length,
    totalRecursos: recursosIndice.length,
  };

  zip.file('manifest.json', JSON.stringify(manifiesto, null, 2));
  zip.file('cuaderno.json', JSON.stringify(contenidoCuaderno, null, 2));

  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
}

async function leerManifiesto(zip: JSZip): Promise<ManifiestoClmim> {
  const entrada = zip.file('manifest.json');
  if (!entrada) {
    throw new Error('El archivo no contiene manifest.json válido de CLMIM.');
  }
  const parsed: unknown = JSON.parse(await entrada.async('string'));
  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    (parsed as { formato?: unknown }).formato !== 'clmim'
  ) {
    throw new Error('El archivo seleccionado no corresponde al formato .clmim.');
  }
  return parsed as ManifiestoClmim;
}

async function restaurarRecursos(
  zip: JSZip,
  indice: IndiceRecursoZip[],
): Promise<RecursoCuaderno[]> {
  const recursos: RecursoCuaderno[] = [];
  for (const item of indice) {
    const archivo = zip.file(item.rutaZip);
    if (!archivo) {
      throw new Error(`Falta el recurso multimedia '${item.nombreArchivo}' dentro del .clmim.`);
    }
    const datosBase64 = await archivo.async('base64');
    recursos.push({
      id: item.id,
      nombreArchivo: item.nombreArchivo,
      mimeType: item.mimeType,
      datosBase64,
    });
  }
  return recursos;
}

export async function importarCuadernoClmim(bytes: ArrayBuffer | Uint8Array): Promise<Cuaderno> {
  const zip = await JSZip.loadAsync(bytes);
  await leerManifiesto(zip);

  const archivoCuaderno = zip.file('cuaderno.json');
  if (!archivoCuaderno) {
    throw new Error('El cuaderno .clmim no contiene cuaderno.json.');
  }

  const datosParsed: unknown = JSON.parse(await archivoCuaderno.async('string'));
  if (!validarEstructuraCuaderno(datosParsed)) {
    throw new Error('La estructura de cuaderno.json en el archivo .clmim es inválida.');
  }

  const recursos = await restaurarRecursos(zip, datosParsed.recursosIndice);
  return {
    ...datosParsed.cuadernoSinBinarios,
    recursos,
  };
}
