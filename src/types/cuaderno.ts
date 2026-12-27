export type TipoCelda = 'teoria' | 'simulacion' | 'imagen' | 'video';

export type TipoGraficaSimulacion =
  | 'senoidal'
  | 'parabola'
  | 'exponencial'
  | 'lineal'
  | 'personalizada';

export type PlantillaCodigoSimulacion =
  | 'onda-echarts'
  | 'pendulo-canvas'
  | 'proyectil-echarts'
  | 'libre';

export type TemaAplicacion = 'dark-nenufar' | 'pastel-nenufar';

export type EscalaInterfaz = 'compacta' | 'normal' | 'grande' | 'extra' | 'maxima';

export interface ConfiguracionApp {
  tema: TemaAplicacion;
  escala: EscalaInterfaz;
}

export interface ParametroSimulacion {
  id: string;
  nombre: string;
  etiqueta: string;
  minimo: number;
  maximo: number;
  paso: number;
  valorInicial: number;
}

export interface ConfiguracionSimulacion {
  tipoGrafica: TipoGraficaSimulacion;
  expresion: string;
  ejeXEtiqueta: string;
  ejeYEtiqueta: string;
  xMin: number;
  xMax: number;
  puntos: number;
  parametros: ParametroSimulacion[];
  modoCodigo?: boolean;
  plantillaCodigo?: PlantillaCodigoSimulacion;
  codigo?: string;
}

export interface DatosMultimedia {
  archivoId: string;
  nombreArchivo: string;
  mimeType: string;
  urlExterna: string;
  pieDeFoto: string;
}

export interface CeldaCuaderno {
  id: string;
  titulo: string;
  tipo: TipoCelda;
  contenidoMarkdown: string;
  seleccionadaParaPresentacion: boolean;
  ordenPresentacion: number;
  simulacion?: ConfiguracionSimulacion;
  multimedia?: DatosMultimedia;
}

export interface RecursoCuaderno {
  id: string;
  nombreArchivo: string;
  mimeType: string;
  datosBase64: string;
}

export interface Cuaderno {
  version: number;
  id: string;
  titulo: string;
  asignatura: string;
  grupo?: string;
  autor: string;
  fechaActualizacion: string;
  celdas: CeldaCuaderno[];
  recursos: RecursoCuaderno[];
}

export interface BibliotecaCuadernos {
  cuadernos: Cuaderno[];
  grupos: string[];
  cuadernoActivoId: string | null;
}

export interface ManifiestoClmim {
  formato: 'clmim';
  versionFormato: number;
  exportadoEn: string;
  titulo: string;
  asignatura: string;
  autor: string;
  totalCeldas: number;
  totalRecursos: number;
}

export interface InfoAplicacion {
  nombre: string;
  version: string;
  plataforma: string;
  archivoInicial: string | null;
}

export interface ResultadoArchivoNativo {
  ruta: string;
  nombreArchivo: string;
  contenidoBase64: string;
}
