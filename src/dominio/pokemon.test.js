import { describe, it, expect } from 'vitest';
import { crearPokemon, normalizarPokemon } from './pokemon.js';

// normalizarPokemon existe para los Pokémon que defina el propio alumno (POO),
// que pueden venir incompletos: las cartas deben recibir siempre un Pokémon
// entero. Estos tests fijan ese contrato.
describe('normalizarPokemon', () => {
  it('completa los campos que faltan con los valores por defecto', () => {
    const completo = normalizarPokemon({ nombre: 'Eevee', ataque: 55 });
    expect(completo).toMatchObject({
      nombre: 'Eevee',
      ataque: 55,
      tipo: 'Normal',
      vida: 100,
      vidaMaxima: 100,
      defensa: 50,
      rival: false,
    });
  });

  it('respeta los valores que ya vienen dados', () => {
    const completo = normalizarPokemon({ nombre: 'Meowth', ataque: 45, vida: 40, rival: true });
    expect(completo.vida).toBe(40);
    expect(completo.rival).toBe(true);
  });

  it('conserva los campos extra (mote, grito…)', () => {
    const completo = normalizarPokemon({ nombre: 'Pikachu', ataque: 55, mote: 'Rayo' });
    expect(completo.mote).toBe('Rayo');
  });

  it('deja igual un Pokémon ya completo de crearPokemon', () => {
    const pokemon = crearPokemon('Pikachu', { tipo: 'Eléctrico', ataque: 55 });
    expect(normalizarPokemon(pokemon)).toEqual(pokemon);
  });
});
