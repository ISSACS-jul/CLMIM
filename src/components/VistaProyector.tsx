import { useEffect, useMemo, useState } from 'react';
import type { ConfiguracionApp, Cuaderno } from '../types/cuaderno';
import {
  aplicarConfiguracionAlDocumento,
  cargarConfiguracionApp,
} from '../services/almacenLocal';
import { crearCuadernoDemo, obtenerCeldasPresentacion } from '../services/cuadernoService';
import {
  leerUltimoEstadoProyeccion,
  solicitarEstadoProyeccion,
  suscribirProyeccion,
} from '../services/proyeccionService';
import { VistaPresentacion } from './VistaPresentacion';

export function VistaProyector() {
  const estadoInicial = useMemo(() => leerUltimoEstadoProyeccion(), []);
  const [cuaderno, setCuaderno] = useState<Cuaderno>(
    () => estadoInicial?.cuaderno ?? crearCuadernoDemo(),
  );
  const [indiceSlide, setIndiceSlide] = useState(() => estadoInicial?.indiceSlide ?? 0);
  const [configuracion, setConfiguracion] = useState<ConfiguracionApp>(
    () => estadoInicial?.configuracion ?? cargarConfiguracionApp(),
  );

  useEffect(() => {
    aplicarConfiguracionAlDocumento(configuracion);
  }, [configuracion]);

  useEffect(() => {
    const desuscribir = suscribirProyeccion((nuevo) => {
      setCuaderno(nuevo.cuaderno);
      setIndiceSlide(nuevo.indiceSlide);
      setConfiguracion(nuevo.configuracion);
    });
    solicitarEstadoProyeccion();
    return desuscribir;
  }, []);

  const diapositivas = useMemo(() => obtenerCeldasPresentacion(cuaderno), [cuaderno]);

  return (
    <VistaPresentacion
      tituloCuaderno={cuaderno.titulo}
      diapositivas={diapositivas}
      recursos={cuaderno.recursos}
      indiceActivo={indiceSlide}
      pantallaCompleta
      modoOscuro={configuracion.tema === 'dark-nenufar'}
      esVentanaProyector
      onCambiarIndice={setIndiceSlide}
      onSalirPantallaCompleta={() => undefined}
    />
  );
}
