import { useRef, useState, type ChangeEvent } from 'react';
import { Copy, Download, FolderPlus, Plus, Search, Settings, Upload } from 'lucide-react';
import type { BibliotecaCuadernos, Cuaderno } from '../types/cuaderno';
import { filtrarCuadernos, GRUPO_POR_DEFECTO, obtenerGruposUnicos } from '../services/bibliotecaService';
import { BotonEliminar } from './BotonEliminar';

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
    <article className="mim-fila flex flex-col justify-between gap-4 sm:flex-row sm:items-center sm:gap-6">
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={props.onAbrir} className="text-left text-base font-bold hover:underline">{cuaderno.titulo}</button>
          <select value={cuaderno.grupo || GRUPO_POR_DEFECTO} onChange={(e) => props.onCambiarGrupo(e.target.value)} aria-label="Grupo del cuaderno" className="clmim-surface-2 clmim-border rounded-md border px-2 py-0.5 text-[11px] font-medium">
            {props.grupos.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
        <p className="clmim-muted text-xs">{cuaderno.asignatura} · {cuaderno.celdas.length} celdas · {diapositivas} en presentación</p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <button type="button" onClick={props.onAbrir} className="clmim-btn-accent rounded-md px-3 py-1.5 text-xs font-semibold">Abrir cuaderno</button>
        <button type="button" onClick={props.onDuplicar} title="Duplicar" className="rounded-md p-1.5 hover:opacity-75"><Copy className="h-4 w-4" /></button>
        <button type="button" onClick={props.onExportar} title="Exportar .clmim" className="rounded-md p-1.5 hover:opacity-75"><Download className="h-4 w-4" /></button>
        <BotonEliminar titulo="Eliminar" onEliminar={props.onEliminar} />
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
        <button key={g} type="button" onClick={() => onSeleccionar(g)} className={`clmim-border rounded-md border px-3 py-1 text-xs font-medium ${grupoActivo === g ? 'clmim-btn-accent' : 'clmim-surface opacity-85 hover:opacity-100'}`}>
          {g === 'TODOS' ? 'Todos los grupos' : g}
        </button>
      ))}
      <div className="flex items-center gap-1">
        <input type="text" value={nuevoGrupo} onChange={(e) => setNuevoGrupo(e.target.value)} placeholder="Nuevo grupo..." className="clmim-surface clmim-border w-32 rounded-md border px-2.5 py-1 text-xs" />
        <button type="button" onClick={crear} title="Crear grupo" className="clmim-surface clmim-border rounded-md border p-1.5 hover:opacity-80"><FolderPlus className="h-3.5 w-3.5" /></button>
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
    <header className="mim-barra flex items-center justify-between gap-4">
      <div className="mim-id">
        <img src="/logo.png" alt="Logo CLMIM" className="mim-logo" />
        <strong>CLMIM</strong>
        <span>/ Mis cuadernos</span>
      </div>
      <div className="flex items-center gap-2">
        <input ref={inputImportRef} type="file" accept=".clmim" onChange={manejarImport} className="hidden" />
        <button type="button" onClick={() => inputImportRef.current?.click()} className="clmim-surface-2 clmim-border inline-flex items-center gap-1.5 rounded-md border px-3 text-xs font-medium"><Upload className="h-4 w-4" /> Importar .clmim</button>
        <button type="button" onClick={onCrear} className="clmim-btn-accent inline-flex items-center gap-1.5 rounded-md px-3.5 text-xs font-semibold"><Plus className="h-4 w-4" /> Nuevo cuaderno</button>
        <button type="button" onClick={onAbrirConfig} title="Opciones" className="clmim-surface-2 clmim-border inline-flex items-center justify-center rounded-md border px-2"><Settings className="h-4 w-4" /></button>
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
    <div className="clmim-bg min-h-screen">
      <CabeceraInicio onCrear={() => props.onCrearCuaderno(grupoActivo === 'TODOS' ? GRUPO_POR_DEFECTO : grupoActivo)} onImportar={props.onImportarClmim} onAbrirConfig={props.onAbrirConfiguracion} />
      <main className="mx-auto max-w-6xl space-y-6 p-6">
        <div className="space-y-3">
          <div className="relative">
            <Search className="clmim-muted absolute left-3 top-2.5 h-4 w-4" />
            <input type="text" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar cuaderno por título, asignatura o grupo..." className="clmim-surface clmim-border w-full rounded-md border py-2 pl-9 pr-4 text-sm focus:outline-none" />
          </div>
          <BarraGrupos grupos={grupos} grupoActivo={grupoActivo} onSeleccionar={setGrupoActivo} onAgregarGrupo={props.onAgregarGrupo} />
        </div>
        <div className="flex flex-col">
          {visibles.map((c) => (
            <TarjetaCuaderno key={c.id} cuaderno={c} grupos={grupos} onAbrir={() => props.onAbrirCuaderno(c.id)} onCambiarGrupo={(g) => props.onCambiarGrupoCuaderno(c.id, g)} onDuplicar={() => props.onDuplicarCuaderno(c.id)} onExportar={() => props.onExportarCuaderno(c)} onEliminar={() => props.onEliminarCuaderno(c.id)} />
          ))}
        </div>
      </main>
    </div>
  );
}
