# Mapa de archivos de CLMIM

## Raíz y entorno
- `public/logo.png`: Logo oficial de CLMIM generado desde la imagen del usuario.
- `.devcontainer/Dockerfile` y `.devcontainer/devcontainer.json`: Entorno reproducible con Node.js 20, Rust y dependencias de sistema para Tauri v2 en Linux.
- `.github/workflows/build.yml`: Compilación automatizada en GitHub Actions para `CLMIM-portable.exe` (Windows) y `CLMIM.AppImage` (Linux).
- `.gitignore`, `LICENSE` (MIT), `README.md`, `AGENTS.md`.
- `package.json`, `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`, `vitest.config.ts`, `tailwind.config.ts`, `postcss.config.js`, `eslint.config.js`, `index.html`.

## Contratos y tipos (`src/types/`)
- `src/types/cuaderno.ts`: Modelos `Cuaderno`, `CeldaCuaderno`, `ConfiguracionSimulacion`, `ParametroSimulacion`, `DatosMultimedia`, `RecursoCuaderno`, `ManifiestoClmim` y contratos Tauri (`InfoAplicacion`, `ResultadoArchivoNativo`).

## Servicios puros (`src/services/`)
- `src/services/cuadernoService.ts` (+ `.test.ts`): Creación de cuadernos vacíos/demo y operaciones inmutables sobre celdas y recursos multimedia.
- `src/services/simulacionService.ts` (+ `.test.ts`): Parser matemático recursivo seguro (sin `eval`), expresiones predefinidas y generación de series `[x, y]` para ECharts.
- `src/services/simulacionCodigoService.ts` (+ `.test.ts`): Plantillas docentes y generador de sandbox HTML (`iframe`) para ejecutar simulaciones JavaScript con `slider()`, `graficar()`, `animar()` y `texto()`.
- `src/services/bibliotecaService.ts` (+ `.test.ts`): Gestión pura de múltiples cuadernos, búsqueda y organización por grupos.
- `src/services/proyeccionService.ts`: Sincronización en tiempo real entre la ventana del docente y la segunda ventana de proyección (`BroadcastChannel` + `localStorage`).
- `src/services/markdownService.ts` (+ `.test.ts`): Conversión segura de Markdown a HTML con escape XSS y fórmulas LaTeX mediante KaTeX.
- `src/services/paqueteClmim.ts` (+ `.test.ts`): Exportación e importación de cuadernos `.clmim` en formato ZIP (`manifest.json`, `cuaderno.json` y carpeta `assets/`).
- `src/services/almacenLocal.ts` (+ `.test.ts`): Serialización y autoguardado resiliente en `localStorage`.

## Utilidades (`src/utils/`)
- `src/utils/errores.ts`: `obtenerMensajeError` para normalizar mensajes de error.
- `src/utils/archivoNavegador.ts`: Lectura/descarga de `.clmim`, conversión de archivos multimedia a Base64/DataURL y puente inicial con Tauri.

## Componentes de interfaz (`src/components/` y `src/`)
- `src/App.tsx`: Orquestador principal de estado, autoguardado, importación/exportación y vista dividida.
- `src/main.tsx` y `src/index.css`: Punto de entrada React e integración de estilos Tailwind y KaTeX.
- `src/components/BarraSuperior.tsx`: Edición de título/asignatura y acciones de nuevo, demo, importar/exportar `.clmim` y pantalla completa.
- `src/components/ListaCeldasTeoria.tsx`: Panel izquierdo con botones de creación de celdas y lista editable.
- `src/components/EditorCelda.tsx`: Tarjeta editable de una celda con ordenamiento, selección de presentación y vista previa.
- `src/components/EditorSimulacion.tsx`: Configuración de modelo matemático, fórmula y rangos de la simulación.
- `src/components/EditorMultimedia.tsx`: Carga de archivos locales o URLs externas de imagen/video.
- `src/components/SimulacionECharts.tsx`: Renderizado ECharts responsivo y sliders en tiempo real.
- `src/components/SimulacionCodigo.tsx`: Ejecución aislada (`iframe sandbox`) de simulaciones con código JS, Canvas 2D y ECharts.
- `src/components/PaginaInicio.tsx`: Biblioteca de inicio con barra superior fija, búsqueda, agrupación de cuadernos y lista en filas horizontales.
- `src/components/PanelConfiguracion.tsx`: Panel lateral `Opciones` (`max-w-2xl`) con secciones planas (temas `dark-nenufar`/`pastel-nenufar`, escala `x0,5`–`x3`, importar/exportar `.clmim`).
- `src/components/BotonEliminar.tsx`: Botón reutilizable que exige mantener pulsado (900ms) con animación de llenado antes de disparar la eliminación.
- `src/components/VistaEditorDividido.tsx`: Vista dividida teoría/presentación para el cuaderno activo.
- `src/components/VistaProyector.tsx`: Vista dedicada para la segunda pantalla/TV (`?modo=proyector`).
- `src/components/VistaContenidoCelda.tsx`: Renderizado unificado de contenido teórico, simulación o multimedia.
- `src/components/VistaPresentacion.tsx`: Panel derecho de diapositivas y modo pantalla completa.
- `src/components/ConfirmModal.tsx`: Modal de confirmación reutilizable para acciones destructivas.
- `src/components/ErrorBoundary.tsx`: Captura fallos de renderizado en React y muestra el detalle del error en pantalla.

## Backend nativo (`src-tauri/`)
- `src-tauri/Cargo.toml`, `src-tauri/build.rs`, `src-tauri/tauri.conf.json`, `src-tauri/capabilities/default.json`, `src-tauri/icons/*`.
- `src-tauri/src/main.rs` y `src-tauri/src/lib.rs`: Punto de entrada y comandos Rust con `#[serde(rename_all = "camelCase")]`.
