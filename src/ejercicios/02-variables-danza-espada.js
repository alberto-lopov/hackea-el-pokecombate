import { crearPokemon } from '../dominio/pokemon.js';

// Ejercicio de operadores y expresiones: calcular un valor a partir del actual.
// El texto vive en el catálogo i18n por id.
export default {
  id: '02-variables-danza-espada',
  saber: 'PRYC.2.A.1.1',
  codigoInicial: `// Scyther usa Danza Espada para duplicar su ataque.
// Ya hemos sacado su ataque actual (50) del Pokémon:
const { ataque } = pokemon;

// Sustituye ____ por una expresión que multiplique ataque para el doble.
const ataqueDoble = ____;

// Esto ya está hecho: aplica el resultado a Scyther.
pokemon.ataque = ataqueDoble;
`,
  crearMundo() {
    const pokemon = crearPokemon('Scyther', { tipo: 'Bicho', vida: 100, ataque: 50 });
    return { variables: { pokemon }, acciones: {} };
  },
  casos: [{ descripcion: 'Combate', comprobar: (m) => m.variables.pokemon.ataque === 100 }],
};
