import { useMemo } from 'react';
import type { CeldaCuaderno, RecursoCuaderno } from '../types/cuaderno';
import { renderizarMarkdownSeguro } from '../services/markdownService';
import { crearDataUrlRecurso } from '../utils/archivoNavegador';
import { SimulacionCodigo } from './SimulacionCodigo';
import { SimulacionECharts } from './SimulacionECharts';

import type { UbicacionSimulacion } from '../services/proyeccionService';

interface PropsVistaContenidoCelda {
  celda: CeldaCuaderno;
  recursos: RecursoCuaderno[];
  modoOscuro?: boolean;
  alturaSimulacionPx?: number;
  ubicacion?: UbicacionSimulacion;
}

function resolverFuenteMultimedia(celda: CeldaCuaderno, recursos: RecursoCuaderno[]): string | null {
  const media = celda.multimedia;
  if (!media) return null;
  if (media.archivoId) {
    const recurso = recursos.find((r) => r.id === media.archivoId);
    if (recurso) return crearDataUrlRecurso(recurso);
  }
  return media.urlExterna.trim() || null;
}

function BloqueMultimedia({ celda, fuente }: { celda: CeldaCuaderno; fuente: string | null }) {
  if (!fuente) {
    return (
      <div className="clmim-border clmim-muted rounded-lg border border-dashed p-6 text-center text-sm">
        Sin archivo ni URL configurada para esta celda.
      </div>
    );
  }
  return (
    <figure className="space-y-2">
      {celda.tipo === 'imagen' ? (
        <img src={fuente} alt={celda.multimedia?.pieDeFoto || celda.titulo} className="mx-auto max-h-96 rounded-lg object-contain shadow" />
      ) : (
        <video src={fuente} controls className="mx-auto max-h-96 w-full rounded-lg bg-black shadow" />
      )}
      {celda.multimedia?.pieDeFoto && (
        <figcaption className="clmim-muted text-center text-xs">{celda.multimedia.pieDeFoto}</figcaption>
      )}
    </figure>
  );
}

function BloqueSimulacion({
  celda,
  modoOscuro,
  alturaSimulacionPx,
  ubicacion,
}: {
  celda: CeldaCuaderno;
  modoOscuro: boolean;
  alturaSimulacionPx: number;
  ubicacion: UbicacionSimulacion;
}) {
  if (celda.tipo !== 'simulacion' || !celda.simulacion) return null;
  if (celda.simulacion.modoCodigo || typeof celda.simulacion.codigo === 'string') {
    return (
      <SimulacionCodigo
        celdaId={celda.id}
        codigo={celda.simulacion.codigo ?? ''}
        modoOscuro={modoOscuro}
        alturaGraficaPx={alturaSimulacionPx}
        ubicacion={ubicacion}
      />
    );
  }
  return <SimulacionECharts config={celda.simulacion} modoOscuro={modoOscuro} alturaPx={alturaSimulacionPx} />;
}

export function VistaContenidoCelda({
  celda,
  recursos,
  modoOscuro = true,
  alturaSimulacionPx = 260,
  ubicacion = 'teoria',
}: PropsVistaContenidoCelda) {
  const htmlMarkdown = useMemo(() => renderizarMarkdownSeguro(celda.contenidoMarkdown), [celda.contenidoMarkdown]);
  const fuenteMultimedia = useMemo(() => resolverFuenteMultimedia(celda, recursos), [celda, recursos]);
  const esMultimedia = celda.tipo === 'imagen' || celda.tipo === 'video';

  return (
    <div className="space-y-4">
      {celda.contenidoMarkdown.trim().length > 0 && (
        <div className="clmim-markdown" dangerouslySetInnerHTML={{ __html: htmlMarkdown }} />
      )}
      <BloqueSimulacion celda={celda} modoOscuro={modoOscuro} alturaSimulacionPx={alturaSimulacionPx} ubicacion={ubicacion} />
      {esMultimedia && <BloqueMultimedia celda={celda} fuente={fuenteMultimedia} />}
    </div>
  );
}
