import { describe, expect, it } from 'vitest';
import {
  agregarGrupoABiblioteca,
  crearBibliotecaInicial,
  crearCuadernoEnBiblioteca,
  duplicarCuadernoEnBiblioteca,
  eliminarCuadernoDeBiblioteca,
  filtrarCuadernos,
} from './bibliotecaService';

describe('bibliotecaService', () => {
  it('crea biblioteca inicial con demo y permite crear y agrupar cuadernos', () => {
    let bib = crearBibliotecaInicial();
    expect(bib.cuadernos).toHaveLength(1);

    bib = agregarGrupoABiblioteca(bib, 'Matemáticas');
    const creado = crearCuadernoEnBiblioteca(bib, 'Matemáticas');
    bib = creado.biblioteca;
    expect(bib.cuadernos).toHaveLength(2);
    expect(bib.grupos).toContain('Matemáticas');
  });

  it('filtra cuadernos por búsqueda y grupo', () => {
    let bib = crearBibliotecaInicial();
    bib = crearCuadernoEnBiblioteca(bib, 'Química').biblioteca;
    const soloFisica = filtrarCuadernos(bib.cuadernos, '', 'Física');
    expect(soloFisica).toHaveLength(1);
    const porTexto = filtrarCuadernos(bib.cuadernos, 'armónico', 'TODOS');
    expect(porTexto).toHaveLength(1);
  });

  it('duplica y elimina cuadernos sin perder el resto', () => {
    let bib = crearBibliotecaInicial();
    const idOriginal = bib.cuadernos[0].id;
    bib = duplicarCuadernoEnBiblioteca(bib, idOriginal);
    expect(bib.cuadernos).toHaveLength(2);
    bib = eliminarCuadernoDeBiblioteca(bib, idOriginal);
    expect(bib.cuadernos).toHaveLength(1);
  });
});
