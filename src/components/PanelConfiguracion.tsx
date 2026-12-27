import { useRef, type ChangeEvent } from 'react';
import { Download, Palette, SlidersHorizontal, Upload, X } from 'lucide-react';
import type { ConfiguracionApp, EscalaInterfaz, TemaAplicacion } from '../types/cuaderno';

interface PropsPanelConfiguracion {
  abierto: boolean;
  configuracion: ConfiguracionApp;
  onCambiarConfiguracion: (nueva: ConfiguracionApp) => void;
  onExportarClmim: () => void;
  onImportarClmim: (archivo: File) => void;
  onCerrar: () => void;
}

const TEMAS: Array<{ id: TemaAplicacion; nombre: string; colores: [string, string, string] }> = [
  { id: 'dark-nenufar', nombre: 'Dark Nenúfar', colores: ['#1c1e20', '#9ccc65', '#f095b2'] },
  { id: 'pastel-nenufar', nombre: 'Pastel Nenúfar', colores: ['#fdf6f8', '#689f38', '#d86b92'] },
];

const ESCALAS: Array<{ id: EscalaInterfaz; etiqueta: string }> = [
  { id: 'compacta', etiqueta: 'x0,5' },
  { id: 'normal', etiqueta: 'x1' },
  { id: 'grande', etiqueta: 'x1,5' },
  { id: 'extra', etiqueta: 'x2' },
  { id: 'maxima', etiqueta: 'x3' },
];

function SelectorTema({ temaActual, onSeleccionar }: { temaActual: TemaAplicacion; onSeleccionar: (tema: TemaAplicacion) => void }) {
  return (
    <div className="mim-seccion space-y-2">
      <span className="flex items-center gap-1.5 text-xs font-semibold">
        <Palette className="h-4 w-4" /> Tema visual (paleta del logo)
      </span>
      <div className="grid grid-cols-2 gap-2">
        {TEMAS.map((tema) => (
          <button key={tema.id} type="button" onClick={() => onSeleccionar(tema.id)} className={`clmim-border flex items-center justify-between rounded-md border px-3 py-2 text-xs font-medium ${temaActual === tema.id ? 'ring-2 ring-[var(--clmim-accent)]' : 'opacity-80 hover:opacity-100'}`}>
            <span>{tema.nombre}</span>
            <span className="flex gap-1">
              {tema.colores.map((c) => <span key={c} style={{ backgroundColor: c }} className="h-3 w-3 rounded-full border border-white/20" />)}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function ControlesConfiguracion({ configuracion, onCambiarConfiguracion, onExportarClmim, onImportarArchivo }: {
  configuracion: ConfiguracionApp;
  onCambiarConfiguracion: (nueva: ConfiguracionApp) => void;
  onExportarClmim: () => void;
  onImportarArchivo: (archivo: File) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const manejarArchivo = (e: ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    onImportarArchivo(archivo);
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      <SelectorTema temaActual={configuracion.tema} onSeleccionar={(tema) => onCambiarConfiguracion({ ...configuracion, tema })} />
      <div className="mim-seccion space-y-2">
        <span className="block text-xs font-semibold">Tamaño de la interfaz</span>
        <div className="grid grid-cols-5 gap-2">
          {ESCALAS.map((esc) => (
            <button key={esc.id} type="button" onClick={() => onCambiarConfiguracion({ ...configuracion, escala: esc.id })} className={`clmim-border rounded-md border py-1.5 text-xs font-medium ${configuracion.escala === esc.id ? 'clmim-btn-accent' : 'opacity-80 hover:opacity-100'}`}>
              {esc.etiqueta}
            </button>
          ))}
        </div>
      </div>
      <div className="mim-seccion space-y-2">
        <span className="block text-xs font-semibold">Cuadernos (.clmim)</span>
        <input ref={inputRef} type="file" accept=".clmim" onChange={manejarArchivo} className="hidden" />
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => inputRef.current?.click()} className="clmim-border clmim-surface-2 inline-flex items-center justify-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium"><Upload className="h-4 w-4" /> Importar</button>
          <button type="button" onClick={onExportarClmim} className="clmim-btn-accent inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium"><Download className="h-4 w-4" /> Exportar</button>
        </div>
      </div>
    </div>
  );
}

export function PanelConfiguracion(props: PropsPanelConfiguracion) {
  if (!props.abierto) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50" role="dialog" aria-modal="true">
      <div className="mim-cajon clmim-border flex h-full w-full max-w-2xl flex-col justify-between overflow-y-auto border-l p-5">
        <div className="space-y-6">
          <div className="clmim-border flex items-center justify-between border-b pb-3">
            <h2 className="flex items-center gap-2 text-xl font-bold"><SlidersHorizontal className="h-5 w-5" /> Opciones</h2>
            <button type="button" onClick={props.onCerrar} aria-label="Cerrar configuración" className="rounded-md p-1 hover:opacity-75"><X className="h-5 w-5" /></button>
          </div>
          <ControlesConfiguracion configuracion={props.configuracion} onCambiarConfiguracion={props.onCambiarConfiguracion} onExportarClmim={props.onExportarClmim} onImportarArchivo={(a) => { props.onImportarClmim(a); props.onCerrar(); }} />
        </div>
        <p className="clmim-muted pt-6 text-[11px]">CLMIM · Cuadernos Docentes Interactivos</p>
      </div>
    </div>
  );
}
