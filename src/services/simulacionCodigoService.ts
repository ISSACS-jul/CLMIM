import type { PlantillaCodigoSimulacion } from '../types/cuaderno';

export interface DefinicionPlantillaSimulacion {
  id: PlantillaCodigoSimulacion;
  nombre: string;
  codigo: string;
}

export const PLANTILLAS_SIMULACION: DefinicionPlantillaSimulacion[] = [
  { id: 'onda-echarts', nombre: 'Onda senoidal', codigo: '' },
];

export function obtenerCodigoPlantilla(_id: PlantillaCodigoSimulacion): string {
  void _id;
  return '';
}

export function esCodigoHtmlCompleto(codigo: string): boolean {
  const recorte = codigo.trim().toLowerCase();
  if (!recorte) return false;
  return (
    recorte.startsWith('<!doctype') ||
    recorte.startsWith('<html') ||
    /^<(head|body|div|canvas|svg|style|script|section|main|header)\b/.test(recorte)
  );
}

export function sanearCodigoParaScriptTag(codigo: string): string {
  return codigo.replace(/<\/script>/gi, '<\\/script>');
}

const RUNTIME_SANDBOX_JS = `const valores = {};
const ordenSliders = [];
const defsSliders = {};
let animacionId = 0;

function enviar(tipo, extra) {
  window.parent.postMessage({ fuente: 'clmim-sim', canalId: CANAL, tipo, ...extra }, '*');
}
function slider(id, etiqueta, min, max, paso, inicial) {
  if (!(id in valores)) valores[id] = inicial;
  if (!defsSliders[id]) ordenSliders.push(id);
  defsSliders[id] = { id, etiqueta, min, max, paso };
  return valores[id];
}
function texto(msg) { document.getElementById('salida').textContent = String(msg); }
function graficar(opcion) { enviar('echarts', { opcion }); }
function animar(fn) {
  const c = document.getElementById('lienzo');
  c.style.display = 'block';
  const ctx = c.getContext('2d');
  const inicio = performance.now();
  function paso(ahora) {
    try { fn((ahora - inicio) / 1000, ctx, c.width, c.height); }
    catch (err) { enviar('error', { mensaje: err && err.message ? err.message : String(err) }); return; }
    animacionId = requestAnimationFrame(paso);
  }
  animacionId = requestAnimationFrame(paso);
}
function renderSliders(ejecutar) {
  const cont = document.getElementById('controles');
  cont.innerHTML = '';
  for (const id of ordenSliders) {
    const d = defsSliders[id];
    const box = document.createElement('label');
    box.className = 'ctrl';
    const top = document.createElement('div');
    top.className = 'ctrl-top';
    const nom = document.createElement('span');
    nom.textContent = d.etiqueta;
    const val = document.createElement('span');
    val.textContent = Number(valores[id]).toFixed(2);
    top.appendChild(nom); top.appendChild(val);
    const inp = document.createElement('input');
    inp.id = 'slider-' + id;
    inp.type = 'range'; inp.min = d.min; inp.max = d.max; inp.step = d.paso; inp.value = valores[id];
    inp.oninput = (e) => { valores[id] = Number(e.target.value); val.textContent = valores[id].toFixed(2); ejecutar(); };
    box.appendChild(top); box.appendChild(inp); cont.appendChild(box);
  }
}`;

export function construirHtmlSandboxSimulacion(
  codigoUsuario: string,
  canalId: string,
  modoOscuro: boolean,
): string {
  if (esCodigoHtmlCompleto(codigoUsuario)) {
    return codigoUsuario;
  }

  const fondo = modoOscuro ? '#1b273d' : '#ffffff';
  const texto = modoOscuro ? '#f1f5f9' : '#1b273d';
  const borde = modoOscuro ? '#314366' : '#e7d4de';
  const acento = modoOscuro ? '#f48fb1' : '#d86b92';
  const codigoSeguro = sanearCodigoParaScriptTag(codigoUsuario);

  return `<!doctype html><html><head><meta charset="utf-8" /><style>
  * { box-sizing: border-box; font-family: system-ui, sans-serif; }
  body { margin: 0; padding: 8px; background: ${fondo}; color: ${texto}; }
  #salida { font-size: 12px; font-weight: 600; color: ${acento}; margin-bottom: 8px; min-height: 16px; }
  #lienzo { display: none; width: 100%; height: 220px; border: 1px solid ${borde}; border-radius: 8px; margin-bottom: 8px; }
  #controles { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 8px; }
  .ctrl { border: 1px solid ${borde}; border-radius: 8px; padding: 6px 8px; font-size: 11px; }
  .ctrl-top { display: flex; justify-content: space-between; margin-bottom: 4px; }
  input[type="range"] { width: 100%; accent-color: ${acento}; }
</style></head><body><div id="salida"></div><canvas id="lienzo" width="600" height="220"></canvas><div id="controles"></div>
<script>const CANAL = ${JSON.stringify(canalId)};
${RUNTIME_SANDBOX_JS}
function ejecutar() {
  cancelAnimationFrame(animacionId); ordenSliders.length = 0;
  for (const k of Object.keys(defsSliders)) delete defsSliders[k];
  document.getElementById('lienzo').style.display = 'none'; document.getElementById('salida').textContent = '';
  try { ${codigoSeguro}
    if (document.getElementById('controles').children.length !== ordenSliders.length) renderSliders(ejecutar);
    enviar('ok', {});
  } catch (err) { enviar('error', { mensaje: err && err.message ? err.message : String(err) }); }
}
ejecutar();</script></body></html>`;
}
