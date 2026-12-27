import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Trash2 } from 'lucide-react';

interface PropsBotonEliminar {
  titulo: string;
  ariaLabel?: string;
  className?: string;
  onEliminar: () => void;
}

const DURACION_MANTENER_MS = 900;

export function BotonEliminar({ titulo, ariaLabel, className = '', onEliminar }: PropsBotonEliminar) {
  const [manteniendo, setManteniendo] = useState(false);
  const temporizadorRef = useRef<number | null>(null);

  const cancelar = () => {
    if (temporizadorRef.current !== null) {
      window.clearTimeout(temporizadorRef.current);
      temporizadorRef.current = null;
    }
    setManteniendo(false);
  };

  useEffect(() => cancelar, []);

  const iniciarPulsacion = (evento: PointerEvent<HTMLButtonElement>) => {
    if (evento.button !== 0 || temporizadorRef.current !== null) return;
    setManteniendo(true);
    temporizadorRef.current = window.setTimeout(() => {
      cancelar();
      onEliminar();
    }, DURACION_MANTENER_MS);
  };

  const manejarTecla = (evento: KeyboardEvent<HTMLButtonElement>) => {
    if (evento.key === 'Enter' || evento.key === ' ') {
      evento.preventDefault();
      onEliminar();
    }
  };

  const claseMantener = manteniendo ? 'mim-manteniendo' : '';

  return (
    <button
      type="button"
      title={`${titulo} (mantén pulsado)`}
      aria-label={ariaLabel ?? titulo}
      onPointerDown={iniciarPulsacion}
      onPointerUp={cancelar}
      onPointerCancel={cancelar}
      onPointerLeave={cancelar}
      onKeyDown={manejarTecla}
      className={`rounded-md p-1.5 text-[var(--clmim-danger)] hover:opacity-90 ${claseMantener} ${className}`}
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
