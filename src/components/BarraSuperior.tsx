import { ArrowLeft, ExternalLink, Maximize2, Settings } from 'lucide-react';
import type { Cuaderno } from '../types/cuaderno';

interface PropsBarraSuperior {
  cuaderno: Cuaderno;
  totalDiapositivas: number;
  onVolverInicio: () => void;
  onCambiarTitulo: (titulo: string) => void;
  onCambiarAsignatura: (asignatura: string) => void;
  onAbrirProyector: () => void;
  onAbrirPresentacionCompleta: () => void;
  onAbrirConfiguracion: () => void;
}

export function BarraSuperior(props: PropsBarraSuperior) {
  const { cuaderno, totalDiapositivas } = props;
  return (
    <header className="clmim-surface clmim-border flex flex-wrap items-center justify-between gap-3 border-b px-4 py-2.5 shadow-sm">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={props.onVolverInicio}
          title="Volver a Mis Cuadernos"
          className="clmim-surface-2 clmim-border inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium hover:opacity-85"
        >
          <ArrowLeft className="h-4 w-4" /> Inicio
        </button>
        <img src="/logo.png" alt="Logo CLMIM" className="h-8 w-8 rounded-lg shadow" />
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
          <input type="text" value={cuaderno.titulo} onChange={(e) => props.onCambiarTitulo(e.target.value)} aria-label="Título del cuaderno" className="rounded border border-transparent bg-transparent px-1.5 py-0.5 text-base font-bold focus:border-[var(--clmim-accent)] focus:outline-none" />
          <input type="text" value={cuaderno.asignatura} onChange={(e) => props.onCambiarAsignatura(e.target.value)} aria-label="Asignatura" className="clmim-muted rounded border border-transparent bg-transparent px-1.5 py-0.5 text-xs focus:border-[var(--clmim-accent)] focus:outline-none" />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={props.onAbrirProyector} disabled={totalDiapositivas === 0} title="Abrir ventana separada solo con la presentación para el proyector o TV" className="clmim-surface-2 clmim-border inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium hover:opacity-85 disabled:opacity-40">
          <ExternalLink className="h-4 w-4" /> Proyectar (TV)
        </button>
        <button type="button" onClick={props.onAbrirPresentacionCompleta} disabled={totalDiapositivas === 0} className="clmim-btn-accent inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold hover:opacity-90 disabled:opacity-40">
          <Maximize2 className="h-4 w-4" /> Presentar ({totalDiapositivas})
        </button>
        <button type="button" onClick={props.onAbrirConfiguracion} title="Configuraciones, tema y exportar/importar" className="clmim-surface-2 clmim-border rounded-lg border p-2 hover:opacity-85">
          <Settings className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
