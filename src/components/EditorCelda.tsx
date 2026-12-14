import { useState } from 'react';
import { ArrowDown, ArrowUp, CheckSquare, Eye, Pencil, Presentation, Square, Trash2 } from 'lucide-react';
import type { CeldaCuaderno, RecursoCuaderno, TipoCelda } from '../types/cuaderno';
import { EditorMultimedia } from './EditorMultimedia';
import { EditorSimulacion } from './EditorSimulacion';
import { VistaContenidoCelda } from './VistaContenidoCelda';
import { limpiarHistorialSimulacion } from '../services/proyeccionService';

interface PropsEditorCelda {
  celda: CeldaCuaderno;
  recursos: RecursoCuaderno[];
  modoOscuro: boolean;
  esPrimera: boolean;
  esUltima: boolean;
  onActualizar: (cambios: Partial<CeldaCuaderno>) => void;
  onAlternarPresentacion: () => void;
  onMover: (direccion: 'arriba' | 'abajo') => void;
  onEliminar: () => void;
  onSubirMultimedia: (archivo: File) => void;
  onMostrarEnPresentacion?: () => void;
}

const ETIQUETAS_TIPO: Record<TipoCelda, string> = {
  teoria: 'Teoría',
  simulacion: 'Simulación',
  imagen: 'Imagen',
  video: 'Video',
};

function BotonesCabecera({
  esPrimera,
  esUltima,
  editando,
  seleccionada,
  onMostrarEnPresentacion,
  onAlternarEditando,
  onMover,
  onEliminar,
}: {
  esPrimera: boolean;
  esUltima: boolean;
  editando: boolean;
  seleccionada: boolean;
  onMostrarEnPresentacion?: () => void;
  onAlternarEditando: () => void;
  onMover: (direccion: 'arriba' | 'abajo') => void;
  onEliminar: () => void;
}) {
  return (
    <div className="flex items-center gap-1">
      {seleccionada && onMostrarEnPresentacion && (
        <button type="button" onClick={onMostrarEnPresentacion} title="Mostrar esta celda ahora en vista previa y TV" className="clmim-surface-2 inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-[var(--clmim-accent)] hover:opacity-80">
          <Presentation className="h-3.5 w-3.5" /> Mostrar
        </button>
      )}
      <button type="button" onClick={onAlternarEditando} className="clmim-muted inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium hover:opacity-80">
        {editando ? <Eye className="h-3.5 w-3.5" /> : <Pencil className="h-3.5 w-3.5" />}
        {editando ? 'Vista' : 'Editar'}
      </button>
      <button type="button" disabled={esPrimera} onClick={() => onMover('arriba')} aria-label="Subir celda" className="clmim-muted rounded p-1 hover:opacity-80 disabled:opacity-30">
        <ArrowUp className="h-4 w-4" />
      </button>
      <button type="button" disabled={esUltima} onClick={() => onMover('abajo')} aria-label="Bajar celda" className="clmim-muted rounded p-1 hover:opacity-80 disabled:opacity-30">
        <ArrowDown className="h-4 w-4" />
      </button>
      <button type="button" onClick={onEliminar} aria-label="Eliminar celda" className="rounded p-1 text-rose-400 hover:opacity-80">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

function CabeceraCelda(props: {
  celda: CeldaCuaderno;
  esPrimera: boolean;
  esUltima: boolean;
  editando: boolean;
  onAlternarEditando: () => void;
  onActualizarTitulo: (titulo: string) => void;
  onAlternarPresentacion: () => void;
  onMover: (direccion: 'arriba' | 'abajo') => void;
  onEliminar: () => void;
  onMostrarEnPresentacion?: () => void;
}) {
  const { celda } = props;
  return (
    <div className="clmim-border flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <button type="button" onClick={props.onAlternarPresentacion} title="Incluir o quitar de la presentación" className="inline-flex items-center gap-1 rounded px-1.5 py-1 text-xs font-medium hover:opacity-85">
          {celda.seleccionadaParaPresentacion ? <CheckSquare className="h-4 w-4 text-[var(--clmim-accent)]" /> : <Square className="clmim-muted h-4 w-4" />}
          <span className="hidden sm:inline">Presentar</span>
        </button>
        <span className="clmim-badge-green rounded-full px-2 py-0.5 text-[11px] font-semibold">{ETIQUETAS_TIPO[celda.tipo]}</span>
        <input type="text" value={celda.titulo} placeholder="Título de la celda..." onChange={(e) => props.onActualizarTitulo(e.target.value)} className="min-w-0 flex-1 rounded border border-transparent bg-transparent px-1.5 py-0.5 text-sm font-semibold focus:border-[var(--clmim-accent)] focus:outline-none" />
      </div>
      <BotonesCabecera esPrimera={props.esPrimera} esUltima={props.esUltima} editando={props.editando} seleccionada={celda.seleccionadaParaPresentacion} onMostrarEnPresentacion={props.onMostrarEnPresentacion} onAlternarEditando={props.onAlternarEditando} onMover={props.onMover} onEliminar={props.onEliminar} />
    </div>
  );
}

function PanelEdicionEspecifica({
  celda,
  onActualizar,
  onSubirMultimedia,
}: {
  celda: CeldaCuaderno;
  onActualizar: (cambios: Partial<CeldaCuaderno>) => void;
  onSubirMultimedia: (archivo: File) => void;
}) {
  const esMultimedia = (celda.tipo === 'imagen' || celda.tipo === 'video') && celda.multimedia;
  return (
    <>
      <textarea rows={celda.tipo === 'teoria' ? 5 : 2} value={celda.contenidoMarkdown} onChange={(e) => onActualizar({ contenidoMarkdown: e.target.value })} placeholder="Escribe Markdown y fórmulas LaTeX ($...$ o $$...$$)..." className="clmim-surface-2 clmim-border w-full rounded-lg border p-2.5 font-mono text-xs focus:outline-none" />
      {celda.tipo === 'simulacion' && celda.simulacion && (
        <EditorSimulacion
          simulacion={celda.simulacion}
          onCambiar={(simulacion) => {
            limpiarHistorialSimulacion(celda.id);
            onActualizar({ simulacion });
          }}
        />
      )}
      {esMultimedia && celda.multimedia && (
        <EditorMultimedia tipo={celda.tipo as 'imagen' | 'video'} multimedia={celda.multimedia} onCambiarDatos={(multimedia) => onActualizar({ multimedia })} onSubirArchivo={onSubirMultimedia} />
      )}
    </>
  );
}

export function EditorCelda(props: PropsEditorCelda) {
  const { celda, recursos, modoOscuro } = props;
  const estaVacia = !celda.titulo.trim() && !celda.contenidoMarkdown.trim();
  const [editando, setEditando] = useState(celda.tipo === 'teoria' || estaVacia);
  const bordeSeleccion = celda.seleccionadaParaPresentacion
    ? 'border-[var(--clmim-accent)] ring-1 ring-[var(--clmim-accent)]/30'
    : 'clmim-border opacity-90';

  return (
    <article className={`clmim-surface rounded-xl border shadow-sm transition ${bordeSeleccion}`}>
      <CabeceraCelda
        celda={celda}
        esPrimera={props.esPrimera}
        esUltima={props.esUltima}
        editando={editando}
        onAlternarEditando={() => setEditando((prev) => !prev)}
        onActualizarTitulo={(titulo) => props.onActualizar({ titulo })}
        onAlternarPresentacion={props.onAlternarPresentacion}
        onMover={props.onMover}
        onEliminar={props.onEliminar}
        onMostrarEnPresentacion={props.onMostrarEnPresentacion}
      />
      <div className="space-y-3 p-3">
        {editando && <PanelEdicionEspecifica celda={celda} onActualizar={props.onActualizar} onSubirMultimedia={props.onSubirMultimedia} />}
        <VistaContenidoCelda celda={celda} recursos={recursos} modoOscuro={modoOscuro} alturaSimulacionPx={230} />
      </div>
    </article>
  );
}
