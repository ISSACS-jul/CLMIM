import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App smoke test', () => {
  it('renderiza la página de inicio con biblioteca de cuadernos sin errores', () => {
    const html = renderToString(createElement(App));
    expect(html).toContain('CLMIM');
    expect(html).toContain('/ Mis cuadernos');
    expect(html).toContain('Nuevo cuaderno');
  });
});
