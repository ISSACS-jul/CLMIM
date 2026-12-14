# Diccionario técnico y comandos

## Extensiones y formatos
- **`.clmim`:** Archivo empaquetado (formato ZIP) que contiene `manifest.json`, `cuaderno.json` y la carpeta `assets/` con imágenes y videos embebidos.
- **`.tsx`:** Componentes de interfaz en React con tipado TypeScript.
- **`.ts`:** Tipos, servicios de lógica pura, utilidades y pruebas unitarias (`.test.ts`).
- **`.rs`:** Código fuente en Rust del contenedor nativo Tauri (`src-tauri/src/`).
- **`.AppImage`:** Paquete ejecutable portable para distribuciones Linux.
- **`CLMIM-portable.exe`:** Ejecutable portable de Windows generado desde el binario de Tauri.

## Comandos de verificación (dentro del devcontainer)
- `npx tsc --noEmit`: Verifica los tipos de TypeScript en modo estricto.
- `npm run lint`: Ejecuta ESLint con reglas de complejidad (máx. 10), profundidad (máx. 3), tamaño de función y prohibición de `any`.
- `npm test`: Ejecuta la suite de pruebas unitarias con Vitest.

## Comandos para uso del usuario (fuera del flujo del agente)
- `npm run dev`: Inicia el servidor de desarrollo Vite en el puerto `1420`.
- `npm run tauri dev`: Inicia la ventana de escritorio Tauri conectada a Vite.
- `npm run tauri build`: Compila la aplicación nativa para el sistema operativo actual.
