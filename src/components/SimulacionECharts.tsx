import { useEffect, useMemo, useRef, useState } from 'react';
import * as echarts from 'echarts';
import type { ConfiguracionSimulacion, ParametroSimulacion } from '../types/cuaderno';
import { generarPuntosSimulacion } from '../services/simulacionService';

interface PropsSimulacionECharts {
  config: ConfiguracionSimulacion;
  modoOscuro?: boolean;
  alturaPx?: number;
}

function crearValoresIniciales(parametros: ParametroSimulacion[]): Record<string, number> {
  const mapa: Record<string, number> = {};
  for (const param of parametros) {
    mapa[param.id] = param.valorInicial;
  }
  return mapa;
}

function construirOpcionesGrafica(
  config: ConfiguracionSimulacion,
  puntos: Array<[number, number]>,
  modoOscuro: boolean,
): echarts.EChartsOption {
  const colorTexto = modoOscuro ? '#cbd5e1' : '#334155';
  const colorRejilla = modoOscuro ? '#334155' : '#e2e8f0';

  return {
    animationDuration: 180,
    grid: { top: 24, right: 20, bottom: 44, left: 52 },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'value',
      name: config.ejeXEtiqueta,
      nameLocation: 'middle',
      nameGap: 26,
      min: config.xMin,
      max: config.xMax,
      axisLabel: { color: colorTexto },
      nameTextStyle: { color: colorTexto },
      splitLine: { lineStyle: { color: colorRejilla } },
    },
    yAxis: {
      type: 'value',
      name: config.ejeYEtiqueta,
      axisLabel: { color: colorTexto },
      nameTextStyle: { color: colorTexto },
      splitLine: { lineStyle: { color: colorRejilla } },
    },
    series: [{ type: 'line', data: puntos, showSymbol: false, smooth: true, lineStyle: { width: 3, color: '#3b82f6' } }],
  };
}

function ControlesParametros({
  parametros,
  valores,
  modoOscuro,
  onCambiarValor,
}: {
  parametros: ParametroSimulacion[];
  valores: Record<string, number>;
  modoOscuro: boolean;
  onCambiarValor: (id: string, valor: number) => void;
}) {
  if (parametros.length === 0) return null;
  const clase = modoOscuro ? 'border-slate-700 bg-slate-800/80 text-slate-200' : 'border-slate-200 bg-slate-50 text-slate-700';

  return (
    <div className={`grid gap-3 rounded-lg border p-3 sm:grid-cols-3 ${clase}`}>
      {parametros.map((param) => {
        const actual = valores[param.id] ?? param.valorInicial;
        return (
          <label key={param.id} className="flex flex-col gap-1 text-xs">
            <span className="flex items-center justify-between font-medium">
              <span>{param.etiqueta}</span>
              <span className="font-mono text-blue-500">{actual.toFixed(2)}</span>
            </span>
            <input type="range" min={param.minimo} max={param.maximo} step={param.paso} value={actual} onChange={(e) => onCambiarValor(param.id, Number(e.target.value))} className="accent-blue-600" />
          </label>
        );
      })}
    </div>
  );
}

export function SimulacionECharts({ config, modoOscuro = false, alturaPx = 280 }: PropsSimulacionECharts) {
  const contenedorRef = useRef<HTMLDivElement | null>(null);
  const instanciaRef = useRef<echarts.ECharts | null>(null);
  const [valores, setValores] = useState<Record<string, number>>(() => crearValoresIniciales(config.parametros));

  useEffect(() => setValores(crearValoresIniciales(config.parametros)), [config.parametros]);
  const puntos = useMemo(() => generarPuntosSimulacion(config, valores), [config, valores]);

  useEffect(() => {
    const elemento = contenedorRef.current;
    if (!elemento) return;
    const grafica = echarts.init(elemento);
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
  }, []);

  useEffect(() => {
    const grafica = instanciaRef.current;
    if (grafica && !grafica.isDisposed()) {
      grafica.setOption(construirOpcionesGrafica(config, puntos, modoOscuro), true);
    }
  }, [config, puntos, modoOscuro]);

  return (
    <div className="space-y-3">
      <div ref={contenedorRef} style={{ height: `${alturaPx}px` }} className="w-full rounded-lg border border-slate-200/60" />
      <ControlesParametros parametros={config.parametros} valores={valores} modoOscuro={modoOscuro} onCambiarValor={(id, valor) => setValores((prev) => ({ ...prev, [id]: valor }))} />
    </div>
  );
}
