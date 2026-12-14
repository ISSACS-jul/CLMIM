import { AlertTriangle } from 'lucide-react';

export interface OpcionesConfirmacion {
  titulo: string;
  mensaje: string;
  textoConfirmar?: string;
  peligroso?: boolean;
}

interface PropsConfirmModal {
  abierto: boolean;
  opciones: OpcionesConfirmacion | null;
  onConfirmar: () => void;
  onCancelar: () => void;
}

export function ConfirmModal({ abierto, opciones, onConfirmar, onCancelar }: PropsConfirmModal) {
  if (!abierto || !opciones) return null;

  const claseBoton = opciones.peligroso ? 'bg-rose-600 hover:bg-rose-700 text-white' : 'clmim-btn-accent';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
      <div className="clmim-surface clmim-border w-full max-w-md rounded-xl border p-6 shadow-2xl">
        <div className="flex items-start gap-3">
          <div className="rounded-full bg-amber-500/20 p-2 text-amber-400">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold">{opciones.titulo}</h3>
            <p className="clmim-muted mt-1 text-sm">{opciones.mensaje}</p>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onCancelar} className="clmim-border rounded-lg border px-4 py-2 text-sm font-medium hover:opacity-80">
            Cancelar
          </button>
          <button type="button" onClick={onConfirmar} className={`rounded-lg px-4 py-2 text-sm font-medium ${claseBoton}`}>
            {opciones.textoConfirmar ?? 'Confirmar'}
          </button>
        </div>
      </div>
    </div>
  );
}
