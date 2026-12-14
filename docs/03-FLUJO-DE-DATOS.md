# Flujo de datos en CLMIM

1. **Inicio de la aplicación (`src/App.tsx`):**
   - Si se ejecuta dentro de Tauri y se abrió un archivo `.clmim` desde el sistema operativo, `cargarArchivoInicialTauri` invoca `obtener_info_aplicacion` y `leer_cuaderno_nativo` en Rust y pasa los bytes a `importarCuadernoClmim`.
   - En ausencia de archivo inicial, intenta restaurar el estado previo desde `cargarCuadernoLocal()` o carga `crearCuadernoDemo()`.

2. **Edición de celdas y simulaciones:**
   - Las acciones en `ListaCeldasTeoria` / `EditorCelda` llaman funciones puras de `cuadernoService.ts` que devuelven un nuevo objeto `Cuaderno` inmutable.
   - Cada cambio dispara `guardarCuadernoLocal(cuaderno)` automáticamente.
   - En celdas de tipo `simulacion`, `SimulacionECharts` evalúa la fórmula mediante `generarPuntosSimulacion` (`simulacionService.ts`) cada vez que el docente mueve un deslizador de parámetro.

3. **Proyección en vista dividida y pantalla completa:**
   - `obtenerCeldasPresentacion(cuaderno)` filtra las celdas con `seleccionadaParaPresentacion === true` ordenadas por `ordenPresentacion`.
   - `VistaPresentacion` reutiliza `VistaContenidoCelda` y `SimulacionECharts`, garantizando paridad visual e interactividad en vivo.

4. **Exportación e importación `.clmim`:**
   - **Exportar:** `exportarCuadernoClmim(cuaderno)` separa los binarios de `cuaderno.recursos` hacia `assets/<id>_<nombre>` dentro de un archivo ZIP, escribe `manifest.json` (`formato: "clmim"`) y `cuaderno.json`, y descarga el archivo con extensión `.clmim`.
   - **Importar:** `importarCuadernoClmim(bytes)` valida `manifest.json` y `cuaderno.json`, reconstruye los `RecursoCuaderno` desde `assets/` y actualiza el cuaderno activo.
