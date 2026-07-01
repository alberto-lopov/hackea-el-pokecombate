import { crearPokemon } from '../dominio/pokemon.js';

// Ejercicio de operadores aritméticos más allá de la multiplicación del 05:
// la resta. El daño de un golpe es el ataque menos la defensa del rival. Se usan
// dos casos con números distintos para forzar la expresión general `ataque -
// defensa`: un valor fijo (p. ej. dano = 15) pasaría uno y fallaría el otro.
// Estrena al rival (pokemonEnemigo) antes de los condicionales.
// El texto (titulo, concepto, enunciado, exito, pista) vive en el catálogo i18n.
export default {
  id: '06-variables-dano',
  tema: 'variables',
  codigoInicial: `// Pikachu golpea al Meowth de Team Rocket.
// El daño de su golpe es su ataque menos la defensa del rival.
// Ya hemos sacado de cada Pokémon el dato que necesitas:
const { ataque } = pokemon;
const { defensa } = pokemonEnemigo;

// Escribe la expresión del daño. Sustituye ____ por: ataque - defensa
const dano = ____;

// Esto ya está hecho: resta el daño a la vida del rival.
pokemonEnemigo.vida = pokemonEnemigo.vida - dano;
`,
  paramsMuestra: { ataque: 55, defensa: 40 },
  crearMundo(params) {
    const pokemon = crearPokemon('Pikachu', { tipo: 'Eléctrico', vida: 100, ataque: params.ataque });
    const pokemonEnemigo = crearPokemon('Meowth', {
      tipo: 'Normal',
      vida: 100,
      defensa: params.defensa,
      rival: true,
    });
    return { variables: { pokemon, pokemonEnemigo }, acciones: {} };
  },
  casos: [
    {
      descripcion: 'Ataque 55 contra defensa 40 (daño 15)',
      params: { ataque: 55, defensa: 40 },
      comprobar: (m) => m.variables.pokemonEnemigo.vida === 85,
    },
    {
      descripcion: 'Ataque 60 contra defensa 30 (daño 30)',
      params: { ataque: 60, defensa: 30 },
      comprobar: (m) => m.variables.pokemonEnemigo.vida === 70,
    },
  ],
};
