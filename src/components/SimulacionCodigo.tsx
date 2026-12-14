import { useEffect, useId, useMemo, useRef, useState } from 'react';
import * as echarts from 'echarts';
import { MonitorPlay } from 'lucide-react';
import {
  construirHtmlSandboxSimulacion,
  esCodigoHtmlCompleto,
} from '../services/simulacionCodigoService';
import {
  obtenerDuenoSimulacion,
  reclamarDuenoSimulacion,
  suscribirDuenoSimulacion,
  type UbicacionSimulacion,
} from '../services/proyeccionService';

interface PropsSimulacionCodigo {
  celdaId: string;
  codigo: string;
  modoOscuro: boolean;
  alturaGraficaPx?: number;
  ubicacion?: UbicacionSimulacion;
}

interface MensajeSimulacion {
  fuente?: string;
  canalId?: string;
  tipo?: 'echarts' | 'error' | 'ok';
  opcion?: echarts.EChartsOption;
  mensaje?: string;
}

const ETIQUETA_UBICACION: Record<UbicacionSimulacion, string> = {
  teoria: 'Teoría',
  presentacion: 'Vista Previa',
  proyector: 'Proyección (TV)',
};

function useGraficaECharts(opcion: echarts.EChartsOption | null, modoOscuro: boolean) {
  const contenedorRef = useRef<HTMLDivElement | null>(null);
  const instanciaRef = useRef<echarts.ECharts | null>(null);
  const tieneOpcion = opcion !== null;

  useEffect(() => {
    const elemento = contenedorRef.current;
    if (!elemento || !tieneOpcion) return;
    const grafica = echarts.init(elemento, modoOscuro ? 'dark' : undefined);
    instanciaRef.current = grafica;
    const observador = new ResizeObserver(() => {
      if (!grafica.isDisposed()) grafica.resize();
    });
    observador.observe(elemento);
    return () => {
      observador.disconnect();
      grafica.dispose();
      instanciaRef.current = null;
    };
  }, [tieneOpcion, modoOscuro]);

  useEffect(() => {
    const grafica = instanciaRef.current;
    if (grafica && !grafica.isDisposed() && opcion) {
      grafica.setOption({ backgroundColor: 'transparent', ...opcion }, true);
    }
  }, [opcion]);

  return contenedorRef;
}

function useMensajesSimulacion(canalId: string) {
  const [opcionECharts, setOpcionECharts] = useState<echarts.EChartsOption | null>(null);
  const [errorCodigo, setErrorCodigo] = useState<string | null>(null);

  useEffect(() => {
    const manejarMensaje = (evento: MessageEvent<MensajeSimulacion>) => {
      const dato = evento.data;
      if (!dato || dato.fuente !== 'clmim-sim' || dato.canalId !== canalId) return;
      if (dato.tipo === 'echarts' && dato.opcion) {
        setOpcionECharts(dato.opcion);
        setErrorCodigo(null);
      } else if (dato.tipo === 'error') {
        setErrorCodigo(dato.mensaje ?? 'Error al ejecutar la simulación.');
      } else if (dato.tipo === 'ok') {
        setErrorCodigo(null);
      }
    };
    window.addEventListener('message', manejarMensaje);
    return () => window.removeEventListener('message', manejarMensaje);
  }, [canalId]);

  return { opcionECharts, errorCodigo };
}

function useDuenoActivo(celdaId: string, ubicacion: UbicacionSimulacion): [UbicacionSimulacion, () => void] {
  const [dueno, setDueno] = useState<UbicacionSimulacion>(() => obtenerDuenoSimulacion(celdaId));

  useEffect(() => {
    if (ubicacion === 'proyector') {
      reclamarDuenoSimulacion(celdaId, 'proyector');
      setDueno('proyector');
    }
    return suscribirDuenoSimulacion(celdaId, setDueno);
  }, [celdaId, ubicacion]);

  const traerAqui = () => {
    reclamarDuenoSimulacion(celdaId, ubicacion);
    setDueno(ubicacion);
  };

  return [dueno, traerAqui];
}

function AvisoSimulacionEnOtroPanel({
  dueno,
  onTraerAqui,
}: {
  dueno: UbicacionSimulacion;
  onTraerAqui: () => void;
}) {
  return (
    <div className="clmim-surface-2 clmim-border flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-8 text-center">
      <MonitorPlay className="h-7 w-7 text-[var(--clmim-accent)]" />
      <p className="text-xs font-medium">
        Simulación activa actualmente en <strong>{ETIQUETA_UBICACION[dueno]}</strong>.
      </p>
      <button type="button" onClick={onTraerAqui} className="clmim-btn-accent rounded-lg px-3.5 py-1.5 text-xs font-semibold hover:opacity-90">
        Traer simulación aquí
      </button>
    </div>
  );
}

export function SimulacionCodigo({
  celdaId,
  codigo,
  modoOscuro,
  alturaGraficaPx = 500,
  ubicacion = 'teoria',
}: PropsSimulacionCodigo) {
  const canalId = useId();
  const [dueno, traerAqui] = useDuenoActivo(celdaId, ubicacion);
  const { opcionECharts, errorCodigo } = useMensajesSimulacion(canalId);
  const graficaRef = useGraficaECharts(opcionECharts, modoOscuro);
  const esHtml = useMemo(() => esCodigoHtmlCompleto(codigo), [codigo]);
  const srcDoc = useMemo(
    () => (codigo.trim() ? construirHtmlSandboxSimulacion(codigo, canalId, modoOscuro) : ''),
    [codigo, canalId, modoOscuro],
  );

  if (!codigo.trim()) {
    return (
      <div className="clmim-border clmim-muted rounded-xl border border-dashed p-6 text-center text-xs">
        Celda de simulación vacía. Pega tu código HTML/CSS/JS o JavaScript y pulsa <strong>Ejecutar</strong>.
      </div>
    );
  }

  if (dueno !== ubicacion) {
    return <AvisoSimulacionEnOtroPanel dueno={dueno} onTraerAqui={traerAqui} />;
  }

  return (
    <div className="space-y-2">
      {errorCodigo && <div className="rounded-lg border border-rose-400/50 bg-rose-950/40 px-3 py-2 font-mono text-xs text-rose-300">Error en simulación: {errorCodigo}</div>}
      {!esHtml && opcionECharts && <div ref={graficaRef} style={{ height: '250px' }} className="clmim-border w-full rounded-lg border" />}
      <iframe title="Simulación CLMIM" sandbox="allow-scripts" srcDoc={srcDoc} style={{ height: esHtml ? `${Math.max(460, alturaGraficaPx)}px` : '260px' }} className="clmim-border w-full rounded-xl border bg-slate-950" />
    </div>
  );
}
