import { describe, it, expect } from 'vitest';
import { t, tituloTema, textoEjercicio } from './index.js';

describe('t', () => {
  it('resuelve una clave por su ruta de puntos', () => {
    expect(t('interfaz.lista.titulo')).toBe('Hackea el combate');
  });

  it('interpola los marcadores con los params', () => {
    expect(t('errores.noDefinido', { nombre: 'pikachu' })).toBe(
      'En este combate no existe nada llamado «pikachu». ¿Lo has escrito bien?',
    );
  });

  it('deja el marcador sin tocar si falta el param', () => {
    expect(t('errores.generico')).toBe('Algo ha fallado en el combate: {mensaje}');
  });

  it('devuelve la propia clave cuando no existe, para que el fallo se vea', () => {
    expect(t('no.existe.esta.clave')).toBe('no.existe.esta.clave');
  });
});

describe('tituloTema', () => {
  it('resuelve el título de un tema por su código de saber (con puntos)', () => {
    expect(tituloTema('PRYC.2.A.1.2')).toBe('Estructuras de control');
  });

  it('devuelve el propio código si el tema no está en el catálogo', () => {
    expect(tituloTema('PRYC.9.Z.9.9')).toBe('PRYC.9.Z.9.9');
  });
});

describe('textoEjercicio', () => {
  it('devuelve el bundle de texto de un ejercicio por id', () => {
    const textos = textoEjercicio('03-condicional-pocion');
    expect(textos.titulo).toBe('La poción justa');
    expect(textos.concepto).toBe('Condicionales');
    expect(textos.enunciado).toMatch(/Charmander/);
  });

  it('devuelve un objeto vacío si el ejercicio no tiene texto', () => {
    expect(textoEjercicio('ejercicio-inexistente')).toEqual({});
  });
});
