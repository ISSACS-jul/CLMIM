import { Activity, BookText, Image, Video } from 'lucide-react';
import type { CeldaCuaderno, RecursoCuaderno, TipoCelda } from '../types/cuaderno';
import { EditorCelda } from './EditorCelda';

interface PropsListaCeldasTeoria {
  celdas: CeldaCuaderno[];
  recursos: RecursoCuaderno[];
  modoOscuro: boolean;
  onAgregarCelda: (tipo: TipoCelda) => void;
  onActualizarCelda: (celdaId: string, cambios: Partial<CeldaCuaderno>) => void;
  onAlternarPresentacion: (celdaId: string) => void;
  onMoverCelda: (celdaId: string, direccion: 'arriba' | 'abajo') => void;
  onEliminarCelda: (celdaId: string) => void;
  onSubirMultimedia: (celdaId: string, archivo: File) => void;
  onMostrarEnPresentacion?: (celdaId: string) => void;
}

const BOTONES_CREACION: Array<{ tipo: TipoCelda; etiqueta: string; icono: typeof BookText }> = [
  { tipo: 'teoria', etiqueta: '+ Teoría', icono: BookText },
  { tipo: 'simulacion', etiqueta: '+ Simulación', icono: Activity },
  { tipo: 'imagen', etiqueta: '+ Imagen', icono: Image },
  { tipo: 'video', etiqueta: '+ Video', icono: Video },
];

function CabeceraTeoria({ onAgregarCelda }: { onAgregarCelda: (tipo: TipoCelda) => void }) {
  return (
    <div className="clmim-surface clmim-border flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5">
      <div>
        <h2 className="text-sm font-bold">Guía de Teoría y Recursos</h2>
        <p className="clmim-muted text-xs">Marca «Presentar» en las celdas que quieres mostrar en clase.</p>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {BOTONES_CREACION.map(({ tipo, etiqueta, icono: Icono }) => (
          <button key={tipo} type="button" onClick={() => onAgregarCelda(tipo)} className="clmim-surface-2 clmim-border inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium hover:opacity-85">
            <Icono className="h-3.5 w-3.5" /> {etiqueta}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ListaCeldasTeoria(props: PropsListaCeldasTeoria) {
  const { celdas, recursos, modoOscuro, onAgregarCelda } = props;
  return (
    <section className="clmim-bg flex h-full flex-col">
      <CabeceraTeoria onAgregarCelda={onAgregarCelda} />
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {celdas.length === 0 ? (
          <div className="clmim-surface clmim-border clmim-muted rounded-xl border border-dashed p-8 text-center text-sm">
            Este cuaderno aún no tiene celdas. Agrega un bloque de teoría, simulación, imagen o video.
          </div>
        ) : (
          celdas.map((celda, indice) => (
            <EditorCelda
              key={celda.id}
              celda={celda}
              recursos={recursos}
              modoOscuro={modoOscuro}
              esPrimera={indice === 0}
              esUltima={indice === celdas.length - 1}
              onActualizar={(cambios) => props.onActualizarCelda(celda.id, cambios)}
              onAlternarPresentacion={() => props.onAlternarPresentacion(celda.id)}
              onMover={(dir) => props.onMoverCelda(celda.id, dir)}
              onEliminar={() => props.onEliminarCelda(celda.id)}
              onSubirMultimedia={(archivo) => props.onSubirMultimedia(celda.id, archivo)}
              onMostrarEnPresentacion={props.onMostrarEnPresentacion ? () => props.onMostrarEnPresentacion?.(celda.id) : undefined}
            />
          ))
        )}
      </div>
    </section>
  );
}
