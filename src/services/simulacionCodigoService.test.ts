import { describe, expect, it } from 'vitest';
import {
  construirHtmlSandboxSimulacion,
  esCodigoHtmlCompleto,
  sanearCodigoParaScriptTag,
} from './simulacionCodigoService';

describe('simulacionCodigoService', () => {
  it('detecta documentos HTML completos y los devuelve intactos sin inyectar scripts', () => {
    const htmlDoc = '<!DOCTYPE html><html><body><canvas id="c"></canvas></body></html>';
    expect(esCodigoHtmlCompleto(htmlDoc)).toBe(true);
    expect(construirHtmlSandboxSimulacion(htmlDoc, 'canal-1', true)).toBe(htmlDoc);
  });

  it('sanea cierres </script> dentro de código JS puro', () => {
    const crudo = 'const x = "</script><script>alert(1)";';
    expect(sanearCodigoParaScriptTag(crudo)).not.toContain('</script>');
  });

  it('envuelve código JS puro con el runtime docente y canalId', () => {
    expect(esCodigoHtmlCompleto("texto('hola')")).toBe(false);
    const html = construirHtmlSandboxSimulacion("texto('hola')", 'canal-1', true);
    expect(html).toContain('"canal-1"');
    expect(html).toContain("texto('hola')");
  });
});
