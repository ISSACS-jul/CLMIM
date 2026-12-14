import { useEffect, useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import { X } from 'lucide-react';
import type { BibliotecaCuadernos, ConfiguracionApp, Cuaderno } from './types/cuaderno';
import { actualizarCelda, registrarRecursoMultimedia } from './services/cuadernoService';
import {
  agregarGrupoABiblioteca,
  crearBibliotecaInicial,
  crearCuadernoEnBiblioteca,
  duplicarCuadernoEnBiblioteca,
  eliminarCuadernoDeBiblioteca,
  guardarCuadernoEnBiblioteca,
} from './services/bibliotecaService';
import {
  aplicarConfiguracionAlDocumento,
  cargarBibliotecaLocal,
  cargarConfiguracionApp,
  cargarCuadernoLocal,
  guardarBibliotecaLocal,
  guardarConfiguracionApp,
  guardarCuadernoLocal,
} from './services/almacenLocal';
import { exportarCuadernoClmim, importarCuadernoClmim } from './services/paqueteClmim';
import { publicarEstadoProyeccion, suscribirProyeccion } from './services/proyeccionService';
import {
  cargarArchivoInicialTauri,
  descargarArchivoBinario,
  leerArchivoComoArrayBuffer,
  leerArchivoComoBase64,
} from './utils/archivoNavegador';
import { obtenerMensajeError } from './utils/errores';
import { ConfirmModal, type OpcionesConfirmacion } from './components/ConfirmModal';
import { PaginaInicio } from './components/PaginaInicio';
import { PanelConfiguracion } from './components/PanelConfiguracion';
import { VistaEditorDividido } from './components/VistaEditorDividido';
import { VistaProyector } from './components/VistaProyector';

interface SolicitudConfirmacion {
  opciones: OpcionesConfirmacion;
  accion: () => void;
}

function esModoProyector(): boolean {
  return typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('modo') === 'proyector';
}

function cargarEstadoBibliotecaInicial(): BibliotecaCuadernos {
  const guardada = cargarBibliotecaLocal();
  if (guardada && guardada.cuadernos.length > 0) return guardada;
  const previo = cargarCuadernoLocal();
  return crearBibliotecaInicial(previo ?? undefined);
}

function aplicarMultimediaACelda(prev: Cuaderno, celdaId: string, archivo: File, datosBase64: string): Cuaderno {
  const celdaActual = prev.celdas.find((c) => c.id === celdaId);
  if (!celdaActual) return prev;
  const { cuaderno: conRecurso, recurso } = registrarRecursoMultimedia(prev, {
    nombreArchivo: archivo.name,
    mimeType: archivo.type || 'application/octet-stream',
    datosBase64,
  });
  return actualizarCelda(conRecurso, celdaId, {
    multimedia: {
      archivoId: recurso.id,
      nombreArchivo: recurso.nombreArchivo,
      mimeType: recurso.mimeType,
      urlExterna: celdaActual.multimedia?.urlExterna ?? '',
      pieDeFoto: celdaActual.multimedia?.pieDeFoto ?? '',
    },
  });
}

function crearAccionesArchivo(
  cuadernoActivo: Cuaderno,
  onImportarExitoso: (importado: Cuaderno) => void,
  actualizarCuaderno: (fn: (prev: Cuaderno) => Cuaderno) => void,
  setMensajeError: Dispatch<SetStateAction<string | null>>,
) {
  const exportar = async (objetivo: Cuaderno = cuadernoActivo) => {
    try {
      const bytes = await exportarCuadernoClmim(objetivo);
      const nombreLimpio = objetivo.titulo.trim().replace(/\s+/g, '_') || 'cuaderno';
      descargarArchivoBinario(bytes, `${nombreLimpio}.clmim`);
    } catch (error: unknown) { setMensajeError(obtenerMensajeError(error)); }
  };
  const importar = async (archivo: File) => {
    try {
      const buffer = await leerArchivoComoArrayBuffer(archivo);
      onImportarExitoso(await importarCuadernoClmim(buffer));
      setMensajeError(null);
    } catch (error: unknown) { setMensajeError(obtenerMensajeError(error)); }
  };
  const subirMultimedia = async (celdaId: string, archivo: File) => {
    try {
      const datosBase64 = await leerArchivoComoBase64(archivo);
      actualizarCuaderno((prev) => aplicarMultimediaACelda(prev, celdaId, archivo, datosBase64));
    } catch (error: unknown) { setMensajeError(obtenerMensajeError(error)); }
  };
  return { exportar, importar, subirMultimedia };
}

function useEfectosSincronizacion(
  biblioteca: BibliotecaCuadernos,
  cuadernoActivo: Cuaderno,
  indiceSlide: number,
  configuracion: ConfiguracionApp,
  onImportarDesdeTauri: (cuaderno: Cuaderno) => void,
  setMensajeError: Dispatch<SetStateAction<string | null>>,
) {
  useEffect(() => { guardarBibliotecaLocal(biblioteca); guardarCuadernoLocal(cuadernoActivo); }, [biblioteca, cuadernoActivo]);
  useEffect(() => { guardarConfiguracionApp(configuracion); aplicarConfiguracionAlDocumento(configuracion); }, [configuracion]);
  useEffect(() => {
    const estado = { cuaderno: cuadernoActivo, indiceSlide, configuracion };
    publicarEstadoProyeccion(estado);
    return suscribirProyeccion(() => undefined, () => publicarEstadoProyeccion(estado));
  }, [cuadernoActivo, indiceSlide, configuracion]);
  useEffect(() => {
    cargarArchivoInicialTauri()
      .then((bytes) => (bytes ? importarCuadernoClmim(bytes) : null))
      .then((importado) => { if (importado) onImportarDesdeTauri(importado); })
      .catch((error: unknown) => setMensajeError(obtenerMensajeError(error)));
  }, [onImportarDesdeTauri, setMensajeError]);
}

function AplicacionPrincipal() {
  const [biblioteca, setBiblioteca] = useState<BibliotecaCuadernos>(cargarEstadoBibliotecaInicial);
  const [vista, setVista] = useState<'inicio' | 'editor'>('inicio');
  const [configuracion, setConfiguracion] = useState<ConfiguracionApp>(cargarConfiguracionApp);
  const [configAbierta, setConfigAbierta] = useState(false);
  const [indiceSlide, setIndiceSlide] = useState(0);
  const [pantallaCompleta, setPantallaCompleta] = useState(false);
  const [mensajeError, setMensajeError] = useState<string | null>(null);
  const [confirmacion, setConfirmacion] = useState<SolicitudConfirmacion | null>(null);

  const cuadernoActivo = useMemo(() => biblioteca.cuadernos.find((c) => c.id === biblioteca.cuadernoActivoId) ?? biblioteca.cuadernos[0], [biblioteca]);
  const actualizarActivo = (fn: (prev: Cuaderno) => Cuaderno) =>
    setBiblioteca((bib) => guardarCuadernoEnBiblioteca(bib, fn(bib.cuadernos.find((c) => c.id === bib.cuadernoActivoId) ?? bib.cuadernos[0])));
  const abrirImportado = useMemo(() => (imp: Cuaderno) => { setBiblioteca((b) => ({ ...guardarCuadernoEnBiblioteca(b, imp), cuadernoActivoId: imp.id })); setIndiceSlide(0); setVista('editor'); }, []);

  useEfectosSincronizacion(biblioteca, cuadernoActivo, indiceSlide, configuracion, abrirImportado, setMensajeError);
  const archivos = crearAccionesArchivo(cuadernoActivo, abrirImportado, actualizarActivo, setMensajeError);
  const pedirConfirmacion = (titulo: string, mensaje: string, accion: () => void) =>
    setConfirmacion({ opciones: { titulo, mensaje, textoConfirmar: 'Continuar', peligroso: true }, accion });

  return (
    <>
      {mensajeError && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-3 rounded-lg bg-rose-600 px-4 py-2 text-xs font-medium text-white shadow-lg">
          <span>{mensajeError}</span>
          <button type="button" onClick={() => setMensajeError(null)} aria-label="Cerrar error"><X className="h-4 w-4" /></button>
        </div>
      )}
      {vista === 'inicio' ? (
        <PaginaInicio biblioteca={biblioteca} onAbrirCuaderno={(id) => { setBiblioteca((b) => ({ ...b, cuadernoActivoId: id })); setIndiceSlide(0); setVista('editor'); }} onCrearCuaderno={(g) => { setBiblioteca(crearCuadernoEnBiblioteca(biblioteca, g).biblioteca); setIndiceSlide(0); setVista('editor'); }} onAgregarGrupo={(n) => setBiblioteca((b) => agregarGrupoABiblioteca(b, n))} onCambiarGrupoCuaderno={(id, g) => setBiblioteca((b) => { const c = b.cuadernos.find((x) => x.id === id); return c ? guardarCuadernoEnBiblioteca(b, { ...c, grupo: g }) : b; })} onDuplicarCuaderno={(id) => setBiblioteca((b) => duplicarCuadernoEnBiblioteca(b, id))} onEliminarCuaderno={(id) => pedirConfirmacion('Eliminar cuaderno', 'Esta acción eliminará el cuaderno de tu biblioteca local.', () => setBiblioteca((b) => (b.cuadernos.length > 1 ? eliminarCuadernoDeBiblioteca(b, id) : b)))} onExportarCuaderno={(c) => void archivos.exportar(c)} onImportarClmim={(a) => void archivos.importar(a)} onAbrirConfiguracion={() => setConfigAbierta(true)} />
      ) : (
        <VistaEditorDividido cuaderno={cuadernoActivo} indiceSlide={indiceSlide} pantallaCompleta={pantallaCompleta} modoOscuro={configuracion.tema === 'dark-nenufar'} onVolverInicio={() => setVista('inicio')} onActualizarCuaderno={actualizarActivo} onCambiarSlide={setIndiceSlide} onCambiarPantallaCompleta={setPantallaCompleta} onAbrirConfiguracion={() => setConfigAbierta(true)} onSolicitarConfirmacion={pedirConfirmacion} onSubirMultimedia={archivos.subirMultimedia} onError={setMensajeError} />
      )}
      <PanelConfiguracion abierto={configAbierta} configuracion={configuracion} onCambiarConfiguracion={setConfiguracion} onExportarClmim={() => void archivos.exportar(cuadernoActivo)} onImportarClmim={(a) => void archivos.importar(a)} onCerrar={() => setConfigAbierta(false)} />
      <ConfirmModal abierto={confirmacion !== null} opciones={confirmacion?.opciones ?? null} onCancelar={() => setConfirmacion(null)} onConfirmar={() => { confirmacion?.accion(); setConfirmacion(null); }} />
    </>
  );
}

export function App() {
  return esModoProyector() ? <VistaProyector /> : <AplicacionPrincipal />;
}

export default App;
