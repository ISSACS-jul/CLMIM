# Cómo funciona la aplicación CLMIM

CLMIM es una aplicación docente de escritorio y web dividida en dos paneles simultáneos:

1. **Panel izquierdo (Teoría y preparación de clase):**
   - Administra un `Cuaderno` compuesto por celdas ordenadas de cuatro tipos: `teoria` (Markdown + LaTeX/KaTeX), `simulacion` (gráficas interactivas con Apache ECharts y sliders de parámetros), `imagen` y `video`.
   - Cada celda tiene el interruptor **Presentar**, que decide si esa celda forma parte de la presentación visible para el alumnado.

2. **Panel derecho (Vista previa y modo presentación):**
   - Filtra únicamente las celdas marcadas para presentación, manteniendo su orden y permitiendo navegar por diapositivas o proyectar en pantalla completa (`Esc`, `←`, `→`).
   - Las simulaciones ECharts siguen siendo totalmente interactivas dentro de la presentación en vivo.

3. **Convivencia React/TypeScript ↔ Tauri (Rust):**
   - Toda la lógica del cuaderno, evaluación matemática segura, renderizado Markdown/KaTeX y empaquetado `.clmim` (ZIP) reside en `src/services/` en TypeScript puro.
   - El contenedor Tauri (`src-tauri/src/lib.rs`) envuelve la aplicación con nombre de producto `CLMIM`, registra la asociación de archivos `.clmim` en Windows y Linux, y expone comandos nativos (`obtener_info_aplicacion`, `leer_cuaderno_nativo`, `guardar_cuaderno_nativo`) cuando la app se abre directamente con un archivo `.clmim`.
