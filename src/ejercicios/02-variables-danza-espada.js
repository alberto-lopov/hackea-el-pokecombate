import { crearPokemon } from '../dominio/pokemon.js';

// Ejercicio de operadores y expresiones: calcular un valor a partir del actual.
export default {
  id: '02-variables-danza-espada',
  concepto: 'Operadores y expresiones',
  saber: 'PRYC.2.A.1.1',
  titulo: 'Danza Espada',
  enunciado:
    'Scyther usa Danza Espada y duplica su ataque. Su ataque actual vale 50: escribe una expresión que calcule el doble.',
  codigoInicial: `// Scyther usa Danza Espada para duplicar su ataque.
// Ya hemos sacado su ataque actual (50) del Pokémon:
const { ataque } = pokemon;

// Sustituye ____ por una expresión que multiplique ataque para el doble.
const ataqueDoble = ____;

// Esto ya está hecho: aplica el resultado a Scyther.
pokemon.ataque = ataqueDoble;
`,
  exito: '¡Increíble! Scyther ha duplicado su ataque hasta 100.',
  pista: 'Multiplica el valor actual: ataque * 2.',
  crearMundo() {
    const pokemon = crearPokemon('Scyther', { tipo: 'Bicho', vida: 100, ataque: 50 });
    return { variables: { pokemon }, acciones: {} };
  },
  casos: [{ descripcion: 'Combate', comprobar: (m) => m.variables.pokemon.ataque === 100 }],
};
