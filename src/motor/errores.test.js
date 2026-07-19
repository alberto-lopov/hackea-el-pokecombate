import { describe, it, expect } from 'vitest';
import { clasificarError } from './errores.js';

// La clasificación de errores decide qué mensaje ve el alumno cuando algo
// falla, así que conviene fijar que cada error habitual cae en su clave y no en
// la genérica. Cada caso construye el Error con el mensaje crudo que produce el
// navegador y comprueba la { clave, params } resultante (el texto vive en el
// catálogo i18n y lo prueba i18n/index.test.js).
describe('clasificarError', () => {
  it('clasifica los errores de sintaxis', () => {
    expect(clasificarError(new SyntaxError('Unexpected token'))).toEqual({
      clave: 'errores.sintaxis',
    });
  });

  it('detecta un hueco ____ sin rellenar antes que el error de variable', () => {
    expect(clasificarError(new ReferenceError('____ is not defined'))).toEqual({
      clave: 'errores.hueco',
    });
  });

  it('nombra la variable inexistente cuando no es un hueco', () => {
    expect(clasificarError(new ReferenceError('ataquE is not defined'))).toEqual({
      clave: 'errores.noDefinido',
      params: { nombre: 'ataquE' },
    });
  });

  it('reconoce identificadores con tildes o eñes (el alumnado programa en español)', () => {
    expect(clasificarError(new ReferenceError('daño is not defined'))).toEqual({
      clave: 'errores.noDefinido',
      params: { nombre: 'daño' },
    });
  });

  it('entiende el mensaje de variable inexistente de Safari', () => {
    expect(clasificarError(new ReferenceError("Can't find variable: ataqueNuevo"))).toEqual({
      clave: 'errores.noDefinido',
      params: { nombre: 'ataqueNuevo' },
    });
  });

  it('detecta el hueco ____ también con el mensaje de Safari', () => {
    expect(clasificarError(new ReferenceError("Can't find variable: ____"))).toEqual({
      clave: 'errores.hueco',
    });
  });

  it('avisa cuando se usa como acción algo que no lo es', () => {
    expect(clasificarError(new TypeError('golpear is not a function'))).toEqual({
      clave: 'errores.noFuncion',
      params: { nombre: 'golpear' },
    });
  });

  it('entiende el mensaje de "no es una función" de Safari (con detalle extra)', () => {
    expect(
      clasificarError(
        new TypeError("golpeár is not a function. (In 'golpeár()', 'golpeár' is undefined)"),
      ),
    ).toEqual({ clave: 'errores.noFuncion', params: { nombre: 'golpeár' } });
  });

  it('avisa al leer una propiedad de algo que no existe', () => {
    expect(
      clasificarError(new TypeError("Cannot read properties of undefined (reading 'vida')")),
    ).toEqual({ clave: 'errores.propiedad' });
  });

  it('entiende el mensaje de propiedad de Firefox', () => {
    expect(
      clasificarError(new TypeError('can\'t access property "vida", pokemon is undefined')),
    ).toEqual({ clave: 'errores.propiedad' });
  });

  it('entiende el mensaje de propiedad de Safari', () => {
    expect(
      clasificarError(new TypeError("undefined is not an object (evaluating 'pokemon.vida')")),
    ).toEqual({ clave: 'errores.propiedad' });
  });

  it('cae en la clave genérica, con el detalle técnico como param, para errores no reconocidos', () => {
    expect(clasificarError(new Error('algo raro'))).toEqual({
      clave: 'errores.generico',
      params: { mensaje: 'algo raro' },
    });
  });
});
