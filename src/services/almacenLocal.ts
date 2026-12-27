import type {
  BibliotecaCuadernos,
  ConfiguracionApp,
  Cuaderno,
  EscalaInterfaz,
} from '../types/cuaderno';

const CLAVE_ALMACENAMIENTO = 'clmim.cuaderno.actual.v1';
const CLAVE_BIBLIOTECA = 'clmim.biblioteca.v1';
const CLAVE_CONFIGURACION = 'clmim.configuracion.v1';

export const CONFIGURACION_POR_DEFECTO: ConfiguracionApp = {
  tema: 'dark-nenufar',
  escala: 'normal',
};

const PORCENTAJES_ESCALA: Record<EscalaInterfaz, string> = {
  compacta: '50%',
  normal: '100%',
  grande: '150%',
  extra: '200%',
  maxima: '300%',
};

export function serializarCuaderno(cuaderno: Cuaderno): string {
  return JSON.stringify(cuaderno);
}

export function deserializarCuaderno(jsonTexto: string): Cuaderno | null {
  try {
    const dato: unknown = JSON.parse(jsonTexto);
    if (typeof dato !== 'object' || dato === null) return null;
    const registro = dato as Partial<Cuaderno>;
    if (
      typeof registro.id !== 'string' ||
      typeof registro.titulo !== 'string' ||
      !Array.isArray(registro.celdas) ||
      !Array.isArray(registro.recursos)
    ) {
      return null;
    }
    return dato as Cuaderno;
  } catch {
    return null;
  }
}

export function guardarCuadernoLocal(cuaderno: Cuaderno, storage?: Storage): void {
  const destino = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!destino) return;
  try {
    destino.setItem(CLAVE_ALMACENAMIENTO, serializarCuaderno(cuaderno));
  } catch {
    // Cuota de almacenamiento local superada.
  }
}

export function cargarCuadernoLocal(storage?: Storage): Cuaderno | null {
  const origen = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!origen) return null;
  const crudo = origen.getItem(CLAVE_ALMACENAMIENTO);
  return crudo ? deserializarCuaderno(crudo) : null;
}

export function guardarBibliotecaLocal(biblioteca: BibliotecaCuadernos, storage?: Storage): void {
  const destino = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!destino) return;
  try {
    destino.setItem(CLAVE_BIBLIOTECA, JSON.stringify(biblioteca));
  } catch {
    // Cuota de almacenamiento local superada.
  }
}

export function cargarBibliotecaLocal(storage?: Storage): BibliotecaCuadernos | null {
  const origen = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!origen) return null;
  try {
    const crudo = origen.getItem(CLAVE_BIBLIOTECA);
    if (!crudo) return null;
    const dato = JSON.parse(crudo) as Partial<BibliotecaCuadernos>;
    if (!Array.isArray(dato.cuadernos) || !Array.isArray(dato.grupos)) return null;
    return dato as BibliotecaCuadernos;
  } catch {
    return null;
  }
}

export function guardarConfiguracionApp(config: ConfiguracionApp, storage?: Storage): void {
  const destino = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!destino) return;
  try {
    destino.setItem(CLAVE_CONFIGURACION, JSON.stringify(config));
  } catch {
    // Ignorar fallo de almacenamiento.
  }
}

export function cargarConfiguracionApp(storage?: Storage): ConfiguracionApp {
  const origen = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!origen) return CONFIGURACION_POR_DEFECTO;
  try {
    const crudo = origen.getItem(CLAVE_CONFIGURACION);
    if (!crudo) return CONFIGURACION_POR_DEFECTO;
    const dato = JSON.parse(crudo) as Partial<ConfiguracionApp>;
    return {
      tema: dato.tema === 'pastel-nenufar' ? 'pastel-nenufar' : 'dark-nenufar',
      escala: dato.escala && dato.escala in PORCENTAJES_ESCALA ? dato.escala : 'normal',
    };
  } catch {
    return CONFIGURACION_POR_DEFECTO;
  }
}

export function aplicarConfiguracionAlDocumento(config: ConfiguracionApp): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-tema', config.tema);
  document.documentElement.style.fontSize = PORCENTAJES_ESCALA[config.escala];
}
