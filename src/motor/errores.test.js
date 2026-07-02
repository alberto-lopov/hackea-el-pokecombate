import { describe, it, expect } from 'vitest';
import { traducirError } from './errores.js';

// La traducción de errores es la cara que ve el alumno cuando algo falla, así
// que conviene fijar que cada error habitual cae en su mensaje y no en el
// genérico. Cada caso construye el Error con el mensaje crudo que produce el
// navegador y comprueba la pista en clave Pokémon.
describe('traducirError', () => {
  it('traduce los errores de sintaxis a una pista sobre signos', () => {
    const mensaje = traducirError(new SyntaxError('Unexpected token'));
    expect(mensaje).toMatch(/paréntesis/);
  });

  it('detecta un hueco ____ sin rellenar antes que el error de variable', () => {
    const mensaje = traducirError(new ReferenceError('____ is not defined'));
    expect(mensaje).toMatch(/hueco/);
  });

  it('nombra la variable inexistente cuando no es un hueco', () => {
    const mensaje = traducirError(new ReferenceError('ataquE is not defined'));
    expect(mensaje).toContain('ataquE');
    expect(mensaje).not.toMatch(/hueco/);
  });

  it('reconoce identificadores con tildes o eñes (el alumnado programa en español)', () => {
    const mensaje = traducirError(new ReferenceError('daño is not defined'));
    expect(mensaje).toContain('daño');
    expect(mensaje).not.toMatch(/hueco/);
  });

  it('entiende el mensaje de variable inexistente de Safari', () => {
    const mensaje = traducirError(new ReferenceError("Can't find variable: ataqueNuevo"));
    expect(mensaje).toContain('ataqueNuevo');
  });

  it('detecta el hueco ____ también con el mensaje de Safari', () => {
    const mensaje = traducirError(new ReferenceError("Can't find variable: ____"));
    expect(mensaje).toMatch(/hueco/);
  });

  it('avisa cuando se usa como acción algo que no lo es', () => {
    const mensaje = traducirError(new TypeError('golpear is not a function'));
    expect(mensaje).toContain('golpear');
  });

  it('entiende el mensaje de "no es una función" de Safari (con detalle extra)', () => {
    const mensaje = traducirError(
      new TypeError("golpeár is not a function. (In 'golpeár()', 'golpeár' is undefined)"),
    );
    expect(mensaje).toContain('golpeár');
  });

  it('avisa al leer una propiedad de algo que no existe', () => {
    const mensaje = traducirError(
      new TypeError("Cannot read properties of undefined (reading 'vida')"),
    );
    expect(mensaje).toMatch(/propiedad/);
  });

  it('entiende el mensaje de propiedad de Firefox', () => {
    const mensaje = traducirError(
      new TypeError('can\'t access property "vida", pokemon is undefined'),
    );
    expect(mensaje).toMatch(/propiedad/);
  });

  it('entiende el mensaje de propiedad de Safari', () => {
    const mensaje = traducirError(
      new TypeError("undefined is not an object (evaluating 'pokemon.vida')"),
    );
    expect(mensaje).toMatch(/propiedad/);
  });

  it('deja un mensaje genérico, con el detalle citado como técnico, para errores no reconocidos', () => {
    const mensaje = traducirError(new Error('algo raro'));
    expect(mensaje).toContain('«algo raro»');
    expect(mensaje).toMatch(/Mensaje técnico/);
  });
});
