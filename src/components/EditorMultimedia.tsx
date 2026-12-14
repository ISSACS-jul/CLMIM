import { useRef, type ChangeEvent } from 'react';
import { Upload } from 'lucide-react';
import type { DatosMultimedia, TipoCelda } from '../types/cuaderno';

interface PropsEditorMultimedia {
  tipo: Extract<TipoCelda, 'imagen' | 'video'>;
  multimedia: DatosMultimedia;
  onCambiarDatos: (datos: DatosMultimedia) => void;
  onSubirArchivo: (archivo: File) => void;
}

function CamposTextoMultimedia({
  multimedia,
  onCambiarDatos,
}: {
  multimedia: DatosMultimedia;
  onCambiarDatos: (datos: DatosMultimedia) => void;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <label className="flex flex-col gap-1 text-slate-600">
        URL externa opcional
        <input type="url" placeholder="https://..." value={multimedia.urlExterna} onChange={(e) => onCambiarDatos({ ...multimedia, urlExterna: e.target.value })} className="rounded border border-slate-300 bg-white px-2 py-1" />
      </label>
      <label className="flex flex-col gap-1 text-slate-600">
        Pie o descripción
        <input type="text" placeholder="Descripción breve" value={multimedia.pieDeFoto} onChange={(e) => onCambiarDatos({ ...multimedia, pieDeFoto: e.target.value })} className="rounded border border-slate-300 bg-white px-2 py-1" />
      </label>
    </div>
  );
}

export function EditorMultimedia({ tipo, multimedia, onCambiarDatos, onSubirArchivo }: PropsEditorMultimedia) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const manejarSeleccion = (evento: ChangeEvent<HTMLInputElement>) => {
    const archivo = evento.target.files?.[0];
    if (!archivo) return;
    onSubirArchivo(archivo);
    evento.target.value = '';
  };

  return (
    <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium text-slate-700">
          {multimedia.nombreArchivo
            ? `Archivo incrustado: ${multimedia.nombreArchivo}`
            : 'Sube un archivo local (se guarda dentro del .clmim) o pega una URL.'}
        </span>
        <input ref={inputRef} type="file" accept={tipo === 'imagen' ? 'image/*' : 'video/*'} onChange={manejarSeleccion} className="hidden" />
        <button type="button" onClick={() => inputRef.current?.click()} className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-100">
          <Upload className="h-3.5 w-3.5" /> Cargar {tipo}
        </button>
      </div>
      <CamposTextoMultimedia multimedia={multimedia} onCambiarDatos={onCambiarDatos} />
    </div>
  );
}
