import { describe, it, expect } from 'vitest';
import { ejerciciosAgrupados, saberDeTema } from './indice.js';

describe('ejerciciosAgrupados', () => {
  it('separa condicionales y bucles en temas distintos aunque compartan saber (A.1.2)', () => {
    const grupos = ejerciciosAgrupados();
    const condicionales = grupos.find((g) => g.tema.tema === 'condicionales');
    const bucles = grupos.find((g) => g.tema.tema === 'bucles');
    expect(condicionales).toBeDefined();
    expect(bucles).toBeDefined();
    expect(condicionales.tema.saber).toBe('PRYC.2.A.1.2');
    expect(bucles.tema.saber).toBe('PRYC.2.A.1.2');
  });

  it('resuelve el título del tema en el idioma activo', () => {
    const grupos = ejerciciosAgrupados();
    expect(grupos.find((g) => g.tema.tema === 'bucles').tema.titulo).toBe('Bucles');
  });

  it('agrupa los ejercicios de funciones en su tema, mapeado a A.1.3', () => {
    const grupos = ejerciciosAgrupados();
    const funciones = grupos.find((g) => g.tema.tema === 'funciones');
    expect(funciones).toBeDefined();
    expect(funciones.tema.saber).toBe('PRYC.2.A.1.3');
    expect(funciones.ejercicios).toHaveLength(3);
  });

  it('conserva el índice global de cada ejercicio, en orden, para la navegación', () => {
    const indices = ejerciciosAgrupados().flatMap((g) => g.ejercicios.map((e) => e.indice));
    expect(indices).toEqual([...indices].sort((a, b) => a - b));
  });
});

describe('saberDeTema', () => {
  it('devuelve el saber del currículo al que se mapea un tema', () => {
    expect(saberDeTema('bucles')).toBe('PRYC.2.A.1.2');
    expect(saberDeTema('variables')).toBe('PRYC.2.A.1.1');
  });

  it('devuelve undefined para un tema desconocido', () => {
    expect(saberDeTema('tema-inexistente')).toBeUndefined();
  });
});
