import { describe, it, expect } from 'vitest';
import { partirFormato } from './formato-texto.js';

describe('partirFormato', () => {
  it('separa la prosa del código marcado con comillas invertidas', () => {
    const segmentos = partirFormato('Si `vida < 20`, usa `usarPocion()`.');
    expect(segmentos).toEqual([
      { tipo: 'texto', valor: 'Si ' },
      { tipo: 'codigo', valor: 'vida < 20' },
      { tipo: 'texto', valor: ', usa ' },
      { tipo: 'codigo', valor: 'usarPocion()' },
      { tipo: 'texto', valor: '.' },
    ]);
  });

  it('un texto sin marcas es un único segmento de texto', () => {
    expect(partirFormato('Sin código')).toEqual([{ tipo: 'texto', valor: 'Sin código' }]);
  });

  it('descarta los segmentos vacíos cuando el código va pegado a los bordes', () => {
    expect(partirFormato('`ataque`')).toEqual([{ tipo: 'codigo', valor: 'ataque' }]);
  });
});
