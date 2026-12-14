import katex from 'katex';

export function escaparHtml(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderizarLatexSeguro(latex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(latex.trim(), {
      displayMode,
      throwOnError: false,
      strict: false,
    });
  } catch {
    return escaparHtml(latex);
  }
}

function formatearEnlaceSeguro(texto: string, urlCruda: string): string {
  const url = urlCruda.trim();
  const esValida = url.startsWith('https://') || url.startsWith('http://');
  if (!esValida) return escaparHtml(texto);
  return `<a href="${escaparHtml(url)}" target="_blank" rel="noopener noreferrer">${texto}</a>`;
}

function formatearLineaEnLinea(linea: string): string {
  const marcadoresMath: string[] = [];
  const conMarcadores = linea.replace(/\$([^$\n]+)\$/g, (_coincidencia, formula: string) => {
    const idx = marcadoresMath.length;
    marcadoresMath.push(renderizarLatexSeguro(formula, false));
    return `@@MATH_INLINE_${idx}@@`;
  });

  let html = escaparHtml(conMarcadores);
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, txt: string, url: string) =>
    formatearEnlaceSeguro(txt, url),
  );

  return html.replace(/@@MATH_INLINE_(\d+)@@/g, (_m, idx: string) => {
    return marcadoresMath[Number(idx)] ?? '';
  });
}

function cerrarListaSiActiva(tipoLista: 'ul' | 'ol' | null, salida: string[]): null {
  if (tipoLista) {
    salida.push(`</${tipoLista}>`);
  }
  return null;
}

const REGLAS_BLOQUE_SIMPLE: Array<{ prefijo: string; etiqueta: string }> = [
  { prefijo: '### ', etiqueta: 'h3' },
  { prefijo: '## ', etiqueta: 'h2' },
  { prefijo: '# ', etiqueta: 'h1' },
  { prefijo: '> ', etiqueta: 'blockquote' },
];

function intentarBloqueConPrefijo(linea: string): string | null {
  for (const regla of REGLAS_BLOQUE_SIMPLE) {
    if (linea.startsWith(regla.prefijo)) {
      const contenido = formatearLineaEnLinea(linea.slice(regla.prefijo.length));
      return `<${regla.etiqueta}>${contenido}</${regla.etiqueta}>`;
    }
  }
  return null;
}

function agregarItemLista(
  tipoObjetivo: 'ul' | 'ol',
  contenidoCrudo: string,
  tipoActual: 'ul' | 'ol' | null,
  salida: string[],
): 'ul' | 'ol' {
  if (tipoActual !== tipoObjetivo) {
    cerrarListaSiActiva(tipoActual, salida);
    salida.push(`<${tipoObjetivo}>`);
  }
  salida.push(`<li>${formatearLineaEnLinea(contenidoCrudo)}</li>`);
  return tipoObjetivo;
}

function procesarLineaSimple(
  linea: string,
  tipoLista: 'ul' | 'ol' | null,
  salida: string[],
): 'ul' | 'ol' | null {
  const bloque = intentarBloqueConPrefijo(linea);
  if (bloque) {
    cerrarListaSiActiva(tipoLista, salida);
    salida.push(bloque);
    return null;
  }
  if (/^[-*] /.test(linea)) {
    return agregarItemLista('ul', linea.slice(2), tipoLista, salida);
  }
  if (/^\d+\. /.test(linea)) {
    return agregarItemLista('ol', linea.replace(/^\d+\. /, ''), tipoLista, salida);
  }

  const cerrada = cerrarListaSiActiva(tipoLista, salida);
  if (linea.trim().length > 0) {
    salida.push(`<p>${formatearLineaEnLinea(linea)}</p>`);
  }
  return cerrada;
}

function extraerBloquesEspeciales(markdown: string): {
  textoBase: string;
  bloques: string[];
} {
  const bloques: string[] = [];
  let textoBase = markdown.replace(/```([\s\S]*?)```/g, (_m, codigo: string) => {
    const idx = bloques.length;
    bloques.push(`<pre><code>${escaparHtml(codigo.trim())}</code></pre>`);
    return `\n@@BLOQUE_${idx}@@\n`;
  });

  textoBase = textoBase.replace(/\$\$([\s\S]*?)\$\$/g, (_m, formula: string) => {
    const idx = bloques.length;
    bloques.push(`<div class="my-3 overflow-x-auto">${renderizarLatexSeguro(formula, true)}</div>`);
    return `\n@@BLOQUE_${idx}@@\n`;
  });

  return { textoBase, bloques };
}

export function renderizarMarkdownSeguro(markdown: string): string {
  const { textoBase, bloques } = extraerBloquesEspeciales(markdown.replace(/\r\n/g, '\n'));
  const lineas = textoBase.split('\n');
  const salida: string[] = [];
  let tipoLista: 'ul' | 'ol' | null = null;

  for (const linea of lineas) {
    const coincidenciaBloque = /^@@BLOQUE_(\d+)@@$/.exec(linea.trim());
    if (coincidenciaBloque) {
      tipoLista = cerrarListaSiActiva(tipoLista, salida);
      salida.push(bloques[Number(coincidenciaBloque[1])] ?? '');
      continue;
    }
    tipoLista = procesarLineaSimple(linea, tipoLista, salida);
  }

  cerrarListaSiActiva(tipoLista, salida);
  return salida.join('\n');
}
