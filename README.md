# CLMIM

**CLMIM** es una aplicación docente de escritorio y web con **vista dividida en dos paneles**:

- **Panel izquierdo (Teoría y preparación de clase):** Organiza tu clase en celdas de contenido teórico (Markdown con fórmulas matemáticas en LaTeX/KaTeX), simulaciones interactivas con **ECharts** y sliders de parámetros en vivo, imágenes y videos.
- **Panel derecho (Presentación en vivo):** Selecciona qué celdas de tu teoría quieres proyectar al alumnado, navega por las diapositivas o abre el modo presentación a pantalla completa manteniendo las simulaciones totalmente interactivas.
- **Cuadernos portables (`.clmim`):** Exporta e importa cuadernos completos en un único archivo `.clmim` (contenedor ZIP con la estructura de celdas y todos sus recursos multimedia embebidos).

## Stack tecnológico

- **Frontend:** React 18, TypeScript estricto, Tailwind CSS, Apache ECharts, KaTeX, JSZip, Lucide Icons.
- **Contenedor de escritorio:** Tauri v2 (Rust), con asociación de archivos `.clmim`.
- **Pruebas y calidad:** Vitest, ESLint (reglas estrictas de complejidad y tipado), `tsc --noEmit`.

## Requisitos de desarrollo

- Node.js 20+
- Rust y Cargo (para compilar Tauri)
- Dependencias nativas de WebKitGTK/Tauri en Linux (incluidas en `.devcontainer/Dockerfile`)

## Comandos útiles

```bash
npm install          # Instalar dependencias
npm run dev          # Iniciar entorno de desarrollo web (Vite)
npm run tauri dev    # Iniciar app de escritorio Tauri en desarrollo
npx tsc --noEmit   # Verificación de tipos TypeScript
npm run lint         # Análisis estático y reglas de complejidad
npm test             # Pruebas unitarias con Vitest
```

## Compilación y lanzamientos

El flujo de GitHub Actions en `.github/workflows/build.yml` compila automáticamente:
- **Windows portable:** `CLMIM-portable.exe` (junto con el soporte de extensión `.clmim`).
- **Linux AppImage:** `CLMIM.AppImage`.

## Licencia

Distribuido bajo la licencia [MIT](LICENSE).
