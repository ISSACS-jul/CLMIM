import { invoke } from '@tauri-apps/api/core';
import { WebviewWindow } from '@tauri-apps/api/webviewWindow';
import type {
  InfoAplicacion,
  RecursoCuaderno,
  ResultadoArchivoNativo,
} from '../types/cuaderno';

export function esEntornoTauri(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

export function leerArchivoComoArrayBuffer(archivo: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onload = () => {
      if (lector.result instanceof ArrayBuffer) {
        resolve(lector.result);
        return;
      }
      reject(new Error('No se pudo leer el contenido binario del archivo.'));
    };
    lector.onerror = () => reject(new Error('Error al leer el archivo seleccionado.'));
    lector.readAsArrayBuffer(archivo);
  });
}

export function leerArchivoComoBase64(archivo: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onload = () => {
      if (typeof lector.result !== 'string') {
        reject(new Error('No se pudo codificar el archivo multimedia.'));
        return;
      }
      const coma = lector.result.indexOf(',');
      resolve(coma >= 0 ? lector.result.slice(coma + 1) : lector.result);
    };
    lector.onerror = () => reject(new Error('Error al leer el archivo multimedia.'));
    lector.readAsDataURL(archivo);
  });
}

export function descargarArchivoBinario(bytes: Uint8Array, nombreArchivo: string): void {
  const copia = new Uint8Array(bytes);
  const blob = new Blob([copia], { type: 'application/vnd.clmim+zip' });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombreArchivo.endsWith('.clmim') ? nombreArchivo : `${nombreArchivo}.clmim`;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function crearDataUrlRecurso(recurso: RecursoCuaderno): string {
  return `data:${recurso.mimeType};base64,${recurso.datosBase64}`;
}

export function decodificarBase64AUint8(base64: string): Uint8Array {
  const binario = atob(base64);
  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i += 1) {
    bytes[i] = binario.charCodeAt(i);
  }
  return bytes;
}

export async function cargarArchivoInicialTauri(): Promise<Uint8Array | null> {
  if (!esEntornoTauri()) return null;
  const info = await invoke<InfoAplicacion>('obtener_info_aplicacion');
  if (!info.archivoInicial) return null;
  const resultado = await invoke<ResultadoArchivoNativo>('leer_cuaderno_nativo', {
    ruta: info.archivoInicial,
  });
  return decodificarBase64AUint8(resultado.contenidoBase64);
}

export async function abrirVentanaProyector(): Promise<void> {
  if (esEntornoTauri()) {
    const existente = await WebviewWindow.getByLabel('proyector');
    if (existente) {
      await existente.setFocus();
      return;
    }
    new WebviewWindow('proyector', {
      url: '/?modo=proyector',
      title: 'CLMIM — Proyección',
      width: 1280,
      height: 760,
    });
    return;
  }
  window.open(
    `${window.location.pathname}?modo=proyector`,
    'clmim-proyector',
    'width=1280,height=760,menubar=no,toolbar=no',
  );
}
