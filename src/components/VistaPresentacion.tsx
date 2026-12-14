import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, Minimize2, Presentation } from 'lucide-react';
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

function CabeceraPresentacion({
  titulo,
  indiceSeguro,
  total,
  mostrarSalir,
  onSalirPantallaCompleta,
}: {
  titulo: string;
  indiceSeguro: number;
  total: number;
  mostrarSalir: boolean;
  onSalirPantallaCompleta: () => void;
}) {
  return (
    <div className="clmim-border flex items-center justify-between border-b px-4 py-2.5">
      <div className="flex items-center gap-2">
        <Presentation className="h-4 w-4 text-[var(--clmim-accent)]" />
        <span className="text-sm font-semibold">{titulo}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="clmim-surface-2 rounded px-2.5 py-0.5 font-mono text-xs">
          {total === 0 ? '0 / 0' : `${indiceSeguro + 1} / ${total}`}
        </span>
        {mostrarSalir && (
          <button type="button" onClick={onSalirPantallaCompleta} className="clmim-surface-2 inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs hover:opacity-80">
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
    <div className="clmim-surface clmim-border flex items-center justify-between border-t px-4 py-2.5">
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

export function VistaPresentacion(props: PropsVistaPresentacion) {
  const { diapositivas, indiceActivo, pantallaCompleta, modoOscuro, onCambiarIndice, onSalirPantallaCompleta } = props;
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
      <CabeceraPresentacion titulo={pantallaCompleta ? props.tituloCuaderno : 'Vista previa de presentación'} indiceSeguro={indiceSeguro} total={total} mostrarSalir={pantallaCompleta && !props.esVentanaProyector} onSalirPantallaCompleta={onSalirPantallaCompleta} />
      <div className="flex-1 overflow-y-auto p-6">
        {!actual ? (
          <div className="clmim-border clmim-muted flex h-full items-center justify-center rounded-xl border border-dashed p-8 text-center text-sm">
            Marca al menos una celda como «Presentar» en el panel izquierdo para ver tu presentación aquí.
          </div>
        ) : (
          <div className="clmim-surface clmim-border mx-auto max-w-4xl space-y-5 rounded-2xl border p-6 shadow-2xl">
            <h2 className="clmim-border border-b pb-3 text-2xl font-bold">{actual.titulo}</h2>
            <VistaContenidoCelda
              celda={actual}
              recursos={props.recursos}
              modoOscuro={modoOscuro}
              alturaSimulacionPx={pantallaCompleta ? 580 : 480}
              ubicacion={props.esVentanaProyector ? 'proyector' : 'presentacion'}
            />
          </div>
        )}
      </div>
      <PieNavegacion diapositivas={diapositivas} indiceSeguro={indiceSeguro} onCambiarIndice={onCambiarIndice} />
    </section>
  );
}
