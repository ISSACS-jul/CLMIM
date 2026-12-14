import { describe, expect, it } from 'vitest';
import { escaparHtml, renderizarMarkdownSeguro } from './markdownService';

describe('markdownService', () => {
  it('escapa etiquetas HTML peligrosas antes de formatear', () => {
    expect(escaparHtml('<script>alert("x")</script>')).toBe(
      '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;',
    );
    const salida = renderizarMarkdownSeguro('Texto <img src=x onerror=alert(1)>');
    expect(salida).not.toContain('<img');
    expect(salida).toContain('&lt;img');
  });

  it('convierte encabezados, listas, énfasis y enlaces seguros', () => {
    const md = [
      '# Título principal',
      'Texto con **negrita** y *cursiva*.',
      '- Elemento uno',
      '- Elemento dos',
      '[Documentación](https://example.com)',
    ].join('\n');

    const html = renderizarMarkdownSeguro(md);
    expect(html).toContain('<h1>Título principal</h1>');
    expect(html).toContain('<strong>negrita</strong>');
    expect(html).toContain('<em>cursiva</em>');
    expect(html).toContain('<ul>');
    expect(html).toContain('<li>Elemento uno</li>');
    expect(html).toContain('href="https://example.com"');
  });

  it('bloquea enlaces javascript: manteniendo solo el texto', () => {
    const html = renderizarMarkdownSeguro('[Haz clic](javascript:alert(1))');
    expect(html).not.toContain('href=');
    expect(html).toContain('Haz clic');
  });

  it('renderiza fórmulas KaTeX en línea y en bloque', () => {
    const html = renderizarMarkdownSeguro('Energía: $E = mc^2$\n\n$$\\int_0^1 x\\,dx$$');
    expect(html).toContain('katex');
  });
});
