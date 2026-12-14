import { useEffect, useState, type KeyboardEvent } from 'react';
import { Play } from 'lucide-react';
import type { ConfiguracionSimulacion } from '../types/cuaderno';

interface PropsEditorSimulacion {
  simulacion: ConfiguracionSimulacion;
  onCambiar: (nuevaConfig: ConfiguracionSimulacion) => void;
}

export function EditorSimulacion({ simulacion, onCambiar }: PropsEditorSimulacion) {
  const [borrador, setBorrador] = useState(simulacion.codigo ?? '');

  useEffect(() => {
    setBorrador(simulacion.codigo ?? '');
  }, [simulacion.codigo]);

  const ejecutarCodigo = () => {
    onCambiar({ ...simulacion, modoCodigo: true, codigo: borrador });
  };

  const manejarAtajo = (evento: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((evento.ctrlKey || evento.metaKey) && evento.key === 'Enter') {
      evento.preventDefault();
      ejecutarCodigo();
    }
  };

  const hayCambiosSinEjecutar = borrador !== (simulacion.codigo ?? '');

  return (
    <div className="clmim-surface-2 clmim-border space-y-2 rounded-lg border p-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="clmim-muted font-mono text-[11px]">
          HTML / CSS / JS completo o JS con slider(), graficar(), animar(), texto()
        </span>
        <button
          type="button"
          onClick={ejecutarCodigo}
          className="clmim-btn-accent inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold hover:opacity-90"
        >
          <Play className="h-3.5 w-3.5" />
          {hayCambiosSinEjecutar ? 'Ejecutar cambios (Ctrl+Enter)' : 'Ejecutar'}
        </button>
      </div>
      <textarea
        rows={10}
        spellCheck={false}
        value={borrador}
        onChange={(e) => setBorrador(e.target.value)}
        onKeyDown={manejarAtajo}
        placeholder="Pega aquí tu código HTML completo (<!DOCTYPE html>...) o JavaScript..."
        className="clmim-border w-full rounded-lg border bg-slate-950 p-2.5 font-mono text-xs text-emerald-200 focus:outline-none"
      />
    </div>
  );
}
