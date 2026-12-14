import { useMemo } from 'react';
import type { Cuaderno } from '../types/cuaderno';
import {
  actualizarCelda,
  agregarCelda,
  alternarSeleccionPresentacion,
  eliminarCelda,
  moverCelda,
  obtenerCeldasPresentacion,
} from '../services/cuadernoService';
import { abrirVentanaProyector } from '../utils/archivoNavegador';
import { obtenerMensajeError } from '../utils/errores';
import { BarraSuperior } from './BarraSuperior';
import { ListaCeldasTeoria } from './ListaCeldasTeoria';
import { VistaPresentacion } from './VistaPresentacion';

interface PropsVistaEditorDividido {
  cuaderno: Cuaderno;
  indiceSlide: number;
  pantallaCompleta: boolean;
  modoOscuro: boolean;
  onVolverInicio: () => void;
  onActualizarCuaderno: (fn: (prev: Cuaderno) => Cuaderno) => void;
  onCambiarSlide: (indice: number) => void;
  onCambiarPantallaCompleta: (valor: boolean) => void;
  onAbrirConfiguracion: () => void;
  onSolicitarConfirmacion: (titulo: string, mensaje: string, accion: () => void) => void;
  onSubirMultimedia: (celdaId: string, archivo: File) => void;
  onError: (msg: string) => void;
}

export function VistaEditorDividido(props: PropsVistaEditorDividido) {
  const { cuaderno, onActualizarCuaderno } = props;
  const diapositivas = useMemo(() => obtenerCeldasPresentacion(cuaderno), [cuaderno]);
  const mostrarCelda = (celdaId: string) => {
    const idx = diapositivas.findIndex((d) => d.id === celdaId);
    if (idx >= 0) props.onCambiarSlide(idx);
  };

  return (
    <div className="clmim-bg flex h-screen flex-col overflow-hidden">
      <BarraSuperior
        cuaderno={cuaderno}
        totalDiapositivas={diapositivas.length}
        onVolverInicio={props.onVolverInicio}
        onCambiarTitulo={(titulo) => onActualizarCuaderno((prev) => ({ ...prev, titulo }))}
        onCambiarAsignatura={(asignatura) => onActualizarCuaderno((prev) => ({ ...prev, asignatura }))}
        onAbrirProyector={() => void abrirVentanaProyector().catch((e: unknown) => props.onError(obtenerMensajeError(e)))}
        onAbrirPresentacionCompleta={() => props.onCambiarPantallaCompleta(true)}
        onAbrirConfiguracion={props.onAbrirConfiguracion}
      />
      <main className="clmim-border grid min-h-0 flex-1 grid-cols-1 divide-y lg:grid-cols-2 lg:divide-x lg:divide-y-0">
        <div className="min-h-0 overflow-hidden">
          <ListaCeldasTeoria
            celdas={cuaderno.celdas}
            recursos={cuaderno.recursos}
            modoOscuro={props.modoOscuro}
            onAgregarCelda={(tipo) => onActualizarCuaderno((prev) => agregarCelda(prev, tipo))}
            onActualizarCelda={(id, cambios) => onActualizarCuaderno((prev) => actualizarCelda(prev, id, cambios))}
            onAlternarPresentacion={(id) => onActualizarCuaderno((prev) => alternarSeleccionPresentacion(prev, id))}
            onMoverCelda={(id, dir) => onActualizarCuaderno((prev) => moverCelda(prev, id, dir))}
            onEliminarCelda={(id) => props.onSolicitarConfirmacion('Eliminar celda', '¿Deseas eliminar esta celda?', () => onActualizarCuaderno((prev) => eliminarCelda(prev, id)))}
            onSubirMultimedia={props.onSubirMultimedia}
            onMostrarEnPresentacion={mostrarCelda}
          />
        </div>
        <div className="min-h-0 overflow-hidden">
          <VistaPresentacion tituloCuaderno={cuaderno.titulo} diapositivas={diapositivas} recursos={cuaderno.recursos} indiceActivo={props.indiceSlide} pantallaCompleta={props.pantallaCompleta} modoOscuro={props.modoOscuro} onCambiarIndice={props.onCambiarSlide} onSalirPantallaCompleta={() => props.onCambiarPantallaCompleta(false)} />
        </div>
      </main>
    </div>
  );
}
