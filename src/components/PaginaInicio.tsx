import { useRef, useState, type ChangeEvent } from 'react';
import { Copy, Download, FolderPlus, Plus, Search, Settings, Trash2, Upload } from 'lucide-react';
import type { BibliotecaCuadernos, Cuaderno } from '../types/cuaderno';
import { filtrarCuadernos, GRUPO_POR_DEFECTO, obtenerGruposUnicos } from '../services/bibliotecaService';

interface PropsPaginaInicio {
  biblioteca: BibliotecaCuadernos;
  onAbrirCuaderno: (id: string) => void;
  onCrearCuaderno: (grupo: string) => void;
  onAgregarGrupo: (nombre: string) => void;
  onCambiarGrupoCuaderno: (cuadernoId: string, grupo: string) => void;
  onDuplicarCuaderno: (id: string) => void;
  onEliminarCuaderno: (id: string) => void;
  onExportarCuaderno: (cuaderno: Cuaderno) => void;
  onImportarClmim: (archivo: File) => void;
  onAbrirConfiguracion: () => void;
}

function TarjetaCuaderno(props: {
  cuaderno: Cuaderno;
  grupos: string[];
  onAbrir: () => void;
  onCambiarGrupo: (grupo: string) => void;
  onDuplicar: () => void;
  onExportar: () => void;
  onEliminar: () => void;
}) {
  const { cuaderno } = props;
  const diapositivas = cuaderno.celdas.filter((c) => c.seleccionadaParaPresentacion).length;
  return (
    <article className="clmim-surface clmim-border flex flex-col justify-between rounded-xl border p-4 shadow-sm transition hover:ring-1 hover:ring-[var(--clmim-accent)]">
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <button type="button" onClick={props.onAbrir} className="text-left text-base font-bold hover:underline">{cuaderno.titulo}</button>
          <select value={cuaderno.grupo || GRUPO_POR_DEFECTO} onChange={(e) => props.onCambiarGrupo(e.target.value)} aria-label="Grupo del cuaderno" className="clmim-surface-2 clmim-border rounded-full border px-2 py-0.5 text-[11px] font-medium">
            {props.grupos.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
        <p className="clmim-muted text-xs">{cuaderno.asignatura}</p>
        <p className="clmim-muted text-[11px]">{cuaderno.celdas.length} celdas · {diapositivas} en presentación</p>
      </div>
      <div className="clmim-border mt-4 flex items-center justify-between border-t pt-3">
        <button type="button" onClick={props.onAbrir} className="clmim-btn-accent rounded-lg px-3 py-1.5 text-xs font-semibold">Abrir cuaderno</button>
        <div className="flex items-center gap-1">
          <button type="button" onClick={props.onDuplicar} title="Duplicar" className="rounded p-1.5 hover:opacity-75"><Copy className="h-4 w-4" /></button>
          <button type="button" onClick={props.onExportar} title="Exportar .clmim" className="rounded p-1.5 hover:opacity-75"><Download className="h-4 w-4" /></button>
          <button type="button" onClick={props.onEliminar} title="Eliminar" className="rounded p-1.5 text-rose-400 hover:opacity-75"><Trash2 className="h-4 w-4" /></button>
        </div>
      </div>
    </article>
  );
}

function BarraGrupos({ grupos, grupoActivo, onSeleccionar, onAgregarGrupo }: {
  grupos: string[];
  grupoActivo: string;
  onSeleccionar: (grupo: string) => void;
  onAgregarGrupo: (nombre: string) => void;
}) {
  const [nuevoGrupo, setNuevoGrupo] = useState('');
  const crear = () => {
    if (!nuevoGrupo.trim()) return;
    onAgregarGrupo(nuevoGrupo.trim());
    setNuevoGrupo('');
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      {['TODOS', ...grupos].map((g) => (
        <button key={g} type="button" onClick={() => onSeleccionar(g)} className={`clmim-border rounded-full border px-3 py-1 text-xs font-medium ${grupoActivo === g ? 'clmim-btn-accent' : 'clmim-surface opacity-85 hover:opacity-100'}`}>
          {g === 'TODOS' ? 'Todos los grupos' : g}
        </button>
      ))}
      <div className="flex items-center gap-1">
        <input type="text" value={nuevoGrupo} onChange={(e) => setNuevoGrupo(e.target.value)} placeholder="Nuevo grupo..." className="clmim-surface clmim-border w-32 rounded-lg border px-2.5 py-1 text-xs" />
        <button type="button" onClick={crear} title="Crear grupo" className="clmim-surface clmim-border rounded-lg border p-1.5 hover:opacity-80"><FolderPlus className="h-3.5 w-3.5" /></button>
      </div>
    </div>
  );
}

function CabeceraInicio({ onCrear, onImportar, onAbrirConfig }: {
  onCrear: () => void;
  onImportar: (archivo: File) => void;
  onAbrirConfig: () => void;
}) {
  const inputImportRef = useRef<HTMLInputElement | null>(null);
  const manejarImport = (e: ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    onImportar(archivo);
    e.target.value = '';
  };
  return (
    <header className="clmim-surface clmim-border flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <img src="/logo.png" alt="Logo CLMIM" className="h-12 w-12 rounded-xl shadow" />
        <div>
          <h1 className="text-xl font-bold">CLMIM — Mis Cuadernos</h1>
          <p className="clmim-muted text-xs">Organiza tus clases con teoría, simulaciones con código y presentación.</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input ref={inputImportRef} type="file" accept=".clmim" onChange={manejarImport} className="hidden" />
        <button type="button" onClick={() => inputImportRef.current?.click()} className="clmim-surface-2 clmim-border inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium"><Upload className="h-4 w-4" /> Importar .clmim</button>
        <button type="button" onClick={onCrear} className="clmim-btn-accent inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"><Plus className="h-4 w-4" /> Nuevo cuaderno</button>
        <button type="button" onClick={onAbrirConfig} title="Configuraciones" className="clmim-surface-2 clmim-border rounded-lg border p-2"><Settings className="h-4 w-4" /></button>
      </div>
    </header>
  );
}

export function PaginaInicio(props: PropsPaginaInicio) {
  const [busqueda, setBusqueda] = useState('');
  const [grupoActivo, setGrupoActivo] = useState('TODOS');
  const grupos = obtenerGruposUnicos(props.biblioteca);
  const visibles = filtrarCuadernos(props.biblioteca.cuadernos, busqueda, grupoActivo);

  return (
    <div className="clmim-bg min-h-screen p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <CabeceraInicio onCrear={() => props.onCrearCuaderno(grupoActivo === 'TODOS' ? GRUPO_POR_DEFECTO : grupoActivo)} onImportar={props.onImportarClmim} onAbrirConfig={props.onAbrirConfiguracion} />
        <div className="space-y-3">
          <div className="relative">
            <Search className="clmim-muted absolute left-3 top-2.5 h-4 w-4" />
            <input type="text" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar cuaderno por título, asignatura o grupo..." className="clmim-surface clmim-border w-full rounded-xl border py-2 pl-9 pr-4 text-sm focus:outline-none" />
          </div>
          <BarraGrupos grupos={grupos} grupoActivo={grupoActivo} onSeleccionar={setGrupoActivo} onAgregarGrupo={props.onAgregarGrupo} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibles.map((c) => (
            <TarjetaCuaderno key={c.id} cuaderno={c} grupos={grupos} onAbrir={() => props.onAbrirCuaderno(c.id)} onCambiarGrupo={(g) => props.onCambiarGrupoCuaderno(c.id, g)} onDuplicar={() => props.onDuplicarCuaderno(c.id)} onExportar={() => props.onExportarCuaderno(c)} onEliminar={() => props.onEliminarCuaderno(c.id)} />
          ))}
        </div>
      </div>
    </div>
  );
}
