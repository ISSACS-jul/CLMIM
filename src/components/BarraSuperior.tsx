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
    <header className="mim-barra flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={props.onVolverInicio}
          title="Volver a Mis Cuadernos"
          className="clmim-surface-2 clmim-border inline-flex shrink-0 items-center gap-1 rounded-md border px-2.5 text-xs font-medium hover:opacity-85"
        >
          <ArrowLeft className="h-4 w-4" /> Inicio
        </button>
        <img src="/logo.png" alt="Logo CLMIM" className="mim-logo shrink-0" />
        <div className="flex min-w-0 flex-col sm:flex-row sm:items-center sm:gap-2">
          <input type="text" value={cuaderno.titulo} onChange={(e) => props.onCambiarTitulo(e.target.value)} aria-label="Título del cuaderno" className="min-w-0 rounded-md border border-transparent bg-transparent px-1.5 py-0.5 text-sm font-bold focus:border-[var(--clmim-accent)] focus:outline-none" />
          <input type="text" value={cuaderno.asignatura} onChange={(e) => props.onCambiarAsignatura(e.target.value)} aria-label="Asignatura" className="clmim-muted min-w-0 rounded-md border border-transparent bg-transparent px-1.5 py-0.5 text-xs focus:border-[var(--clmim-accent)] focus:outline-none" />
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button type="button" onClick={props.onAbrirProyector} disabled={totalDiapositivas === 0} title="Abrir ventana separada solo con la presentación para el proyector o TV" className="clmim-surface-2 clmim-border inline-flex items-center gap-1.5 rounded-md border px-3 text-xs font-medium hover:opacity-85 disabled:opacity-40">
          <ExternalLink className="h-4 w-4" /> Proyectar (TV)
        </button>
        <button type="button" onClick={props.onAbrirPresentacionCompleta} disabled={totalDiapositivas === 0} className="clmim-btn-accent inline-flex items-center gap-1.5 rounded-md px-3 text-xs font-semibold hover:opacity-90 disabled:opacity-40">
          <Maximize2 className="h-4 w-4" /> Presentar ({totalDiapositivas})
        </button>
        <button type="button" onClick={props.onAbrirConfiguracion} title="Opciones, tema y exportar/importar" className="clmim-surface-2 clmim-border inline-flex items-center justify-center rounded-md border px-2 hover:opacity-85">
          <Settings className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
