import { describe, it, expect, afterEach } from 'vitest';
import { t, tituloTema, textoEjercicio } from './index.js';
import { cambiarIdioma } from '../estado/idioma.js';
import es from './es.js';
import en from './en.js';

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
    expect(t('errores.generico')).toContain('{mensaje}');
  });

  it('devuelve la propia clave cuando no existe, para que el fallo se vea', () => {
    expect(t('no.existe.esta.clave')).toBe('no.existe.esta.clave');
  });
});

describe('tituloTema', () => {
  it('resuelve el título de un tema por su identificador', () => {
    expect(tituloTema('condicionales')).toBe('Condicionales');
  });

  it('devuelve el propio identificador si el tema no está en el catálogo', () => {
    expect(tituloTema('tema-inexistente')).toBe('tema-inexistente');
  });
});

describe('textoEjercicio', () => {
  it('devuelve el bundle de texto de un ejercicio por id', () => {
    const textos = textoEjercicio('07-condicional-pocion');
    expect(textos.titulo).toBe('La poción justa');
    expect(textos.concepto).toBe('Condicionales');
    expect(textos.enunciado).toMatch(/Charmander/);
  });

  it('devuelve un objeto vacío si el ejercicio no tiene texto', () => {
    expect(textoEjercicio('ejercicio-inexistente')).toEqual({});
  });
});

// Estructura de claves de un catálogo, como rutas de puntos ordenadas. Si los
// dos catálogos producen la misma lista, ninguna clave se ha quedado sin
// traducir en ningún sentido (más fuerte que probar el fallback clave a clave).
function claves(objeto, prefijo = '') {
  return Object.entries(objeto)
    .flatMap(([clave, valor]) =>
      typeof valor === 'object' && valor !== null
        ? claves(valor, `${prefijo}${clave}.`)
        : [`${prefijo}${clave}`],
    )
    .sort();
}

describe('catálogo en inglés', () => {
  afterEach(() => cambiarIdioma('es'));

  it('tiene exactamente las mismas claves que el español', () => {
    expect(claves(en)).toEqual(claves(es));
  });

  it('todas sus hojas son texto', () => {
    const hojas = (objeto) =>
      Object.values(objeto).flatMap((valor) =>
        typeof valor === 'object' && valor !== null ? hojas(valor) : [valor],
      );
    for (const hoja of hojas(en)) {
      expect(typeof hoja).toBe('string');
    }
    expect(claves(en).length).toBeGreaterThan(100);
  });

  it('al cambiar de idioma, t() y textoEjercicio() resuelven en inglés', () => {
    cambiarIdioma('en');
    expect(t('interfaz.lista.titulo')).toBe('Hack the Battle');
    expect(t('errores.hueco')).toMatch(/blank ____/);
    expect(textoEjercicio('07-condicional-pocion').titulo).toBe('The Right Potion');
    expect(tituloTema('bucles')).toBe('Loops');
  });

  it('al volver a español, todo vuelve a resolver en español', () => {
    cambiarIdioma('en');
    cambiarIdioma('es');
    expect(t('interfaz.lista.titulo')).toBe('Hackea el combate');
  });
});
