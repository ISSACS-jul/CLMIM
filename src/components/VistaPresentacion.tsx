import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, Presentation, ZoomIn, ZoomOut } from 'lucide-react';
import type { CeldaCuaderno, RecursoCuaderno } from '../types/cuaderno';
import { VistaContenidoCelda } from './VistaContenidoCelda';

interface PropsVistaPresentacion {
  tituloCuaderno: string;
  diapositivas: CeldaCuaderno[];
  recursos: RecursoCuaderno[];
  indiceActivo: number;
  pantallaCompleta: boolean;
  modoOscuro: boolean;
  esVentanaProyector?: boolean;
  onCambiarIndice: (nuevoIndice: number) => void;
  onSalirPantallaCompleta: () => void;
}

function ControlesZoom({
  zoom,
  onCambiarZoom,
}: {
  zoom: number;
  onCambiarZoom: (nuevo: number) => void;
}) {
  return (
    <div className="clmim-surface-2 clmim-border inline-flex items-center gap-1 rounded-lg border px-1.5 py-0.5 text-xs">
      <button type="button" onClick={() => onCambiarZoom(Math.max(0.6, Number((zoom - 0.1).toFixed(2))))} title="Reducir zoom" className="rounded p-1 hover:opacity-75">
        <ZoomOut className="h-3.5 w-3.5" />
      </button>
      <button type="button" onClick={() => onCambiarZoom(1)} title="Restablecer 100%" className="min-w-[3rem] text-center font-mono text-[11px] font-semibold">
        {Math.round(zoom * 100)}%
      </button>
      <button type="button" onClick={() => onCambiarZoom(Math.min(1.6, Number((zoom + 0.1).toFixed(2))))} title="Aumentar zoom" className="rounded p-1 hover:opacity-75">
        <ZoomIn className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function CabeceraPresentacion(props: {
  titulo: string;
  indiceSeguro: number;
  total: number;
  zoom: number;
  mostrarSalir: boolean;
  esVentanaProyector?: boolean;
  onCambiarZoom: (z: number) => void;
  onSalirPantallaCompleta: () => void;
}) {
  const alternarFullscreenNavegador = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.();
  };

  return (
    <div className="clmim-border flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2">
      <div className="flex items-center gap-2">
        <Presentation className="h-4 w-4 text-[var(--clmim-accent)]" />
        <span className="text-sm font-semibold">{props.titulo}</span>
      </div>
      <div className="flex items-center gap-2">
        <ControlesZoom zoom={props.zoom} onCambiarZoom={props.onCambiarZoom} />
        <span className="clmim-surface-2 rounded px-2.5 py-0.5 font-mono text-xs">
          {props.total === 0 ? '0 / 0' : `${props.indiceSeguro + 1} / ${props.total}`}
        </span>
        {props.esVentanaProyector && (
          <button type="button" onClick={alternarFullscreenNavegador} title="Pantalla completa del monitor/TV" className="clmim-surface-2 inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs hover:opacity-80">
            <Maximize2 className="h-3.5 w-3.5" /> TV Completa
          </button>
        )}
        {props.mostrarSalir && (
          <button type="button" onClick={props.onSalirPantallaCompleta} className="clmim-surface-2 inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs hover:opacity-80">
            <Minimize2 className="h-3.5 w-3.5" /> Salir (Esc)
          </button>
        )}
      </div>
    </div>
  );
}

function PieNavegacion({
  diapositivas,
  indiceSeguro,
  onCambiarIndice,
}: {
  diapositivas: CeldaCuaderno[];
  indiceSeguro: number;
  onCambiarIndice: (indice: number) => void;
}) {
  if (diapositivas.length === 0) return null;
  const total = diapositivas.length;

  return (
    <div className="clmim-surface clmim-border flex items-center justify-between border-t px-4 py-2">
      <button type="button" disabled={indiceSeguro === 0} onClick={() => onCambiarIndice(indiceSeguro - 1)} className="clmim-border inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-medium hover:opacity-80 disabled:opacity-40">
        <ChevronLeft className="h-4 w-4" /> Anterior
      </button>
      <div className="flex flex-wrap justify-center gap-1.5">
        {diapositivas.map((slide, idx) => (
          <button key={slide.id} type="button" onClick={() => onCambiarIndice(idx)} title={slide.titulo} className={`h-2.5 w-6 rounded-full transition ${idx === indiceSeguro ? 'bg-[var(--clmim-accent)]' : 'bg-slate-600/50 hover:bg-slate-500/70'}`} />
        ))}
      </div>
      <button type="button" disabled={indiceSeguro >= total - 1} onClick={() => onCambiarIndice(indiceSeguro + 1)} className="clmim-border inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-medium hover:opacity-80 disabled:opacity-40">
        Siguiente <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}

function CuerpoDiapositiva({
  actual,
  recursos,
  pantallaCompleta,
  modoOscuro,
  zoom,
  esVentanaProyector,
}: {
  actual: CeldaCuaderno | undefined;
  recursos: RecursoCuaderno[];
  pantallaCompleta: boolean;
  modoOscuro: boolean;
  zoom: number;
  esVentanaProyector?: boolean;
}) {
  if (!actual) {
    return (
      <div className="clmim-border clmim-muted flex h-full items-center justify-center rounded-xl border border-dashed p-8 text-center text-sm">
        Marca al menos una celda como «Presentar» en el panel izquierdo para ver tu presentación aquí.
      </div>
    );
  }
  const claseContenedor = pantallaCompleta ? 'w-full space-y-3' : 'clmim-surface clmim-border mx-auto max-w-4xl space-y-4 rounded-2xl border p-5 shadow-2xl';
  return (
    <div className={claseContenedor} style={{ zoom }}>
      {actual.titulo.trim() && <h2 className="clmim-border border-b pb-2 text-2xl font-bold">{actual.titulo}</h2>}
      <VistaContenidoCelda celda={actual} recursos={recursos} modoOscuro={modoOscuro} alturaSimulacionPx={pantallaCompleta ? 680 : 480} ubicacion={esVentanaProyector ? 'proyector' : 'presentacion'} />
    </div>
  );
}

export function VistaPresentacion(props: PropsVistaPresentacion) {
  const { diapositivas, indiceActivo, pantallaCompleta, modoOscuro, onCambiarIndice, onSalirPantallaCompleta } = props;
  const [zoom, setZoom] = useState(1);
  const total = diapositivas.length;
  const indiceSeguro = total === 0 ? 0 : Math.min(indiceActivo, total - 1);
  const actual = diapositivas[indiceSeguro];

  useEffect(() => {
    if (!pantallaCompleta) return;
    const manejarTecla = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape' && !props.esVentanaProyector) onSalirPantallaCompleta();
      if (evento.key === 'ArrowRight' && indiceSeguro < total - 1) onCambiarIndice(indiceSeguro + 1);
      if (evento.key === 'ArrowLeft' && indiceSeguro > 0) onCambiarIndice(indiceSeguro - 1);
    };
    window.addEventListener('keydown', manejarTecla);
    return () => window.removeEventListener('keydown', manejarTecla);
  }, [pantallaCompleta, props.esVentanaProyector, indiceSeguro, total, onCambiarIndice, onSalirPantallaCompleta]);

  const claseRaiz = pantallaCompleta ? 'clmim-bg fixed inset-0 z-40 flex flex-col' : 'clmim-bg flex h-full flex-col';

  return (
    <section className={claseRaiz}>
      <CabeceraPresentacion titulo={pantallaCompleta ? props.tituloCuaderno : 'Vista previa de presentación'} indiceSeguro={indiceSeguro} total={total} zoom={zoom} mostrarSalir={pantallaCompleta && !props.esVentanaProyector} esVentanaProyector={props.esVentanaProyector} onCambiarZoom={setZoom} onSalirPantallaCompleta={onSalirPantallaCompleta} />
      <div className={`flex-1 overflow-y-auto ${pantallaCompleta ? 'p-3 sm:p-4' : 'p-5'}`}>
        <CuerpoDiapositiva actual={actual} recursos={props.recursos} pantallaCompleta={pantallaCompleta} modoOscuro={modoOscuro} zoom={zoom} esVentanaProyector={props.esVentanaProyector} />
      </div>
      <PieNavegacion diapositivas={diapositivas} indiceSeguro={indiceSeguro} onCambiarIndice={onCambiarIndice} />
    </section>
  );
}
