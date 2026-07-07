import { crearPokemon } from '../dominio/pokemon.js';

// Segundo ejercicio de for: el límite es un dato, no un número escrito a
// mano. Golpes Furia golpea entre 2 y 5 veces y cada uso fija cuántas: el
// alumno completa la condición comparando el contador con `veces`, que sale
// del movimiento por desestructuración prerrellenada (nada de variables
// mágicas). Dos casos con veces distintas fuerzan un for de verdad: una tanda
// fija de golpear() pasa uno y falla el otro, igual que en el while (12). El
// movimiento no es un Pokémon (no tiene ataque), así que no se pinta como
// carta. El texto vive en el catálogo i18n por id.
export default {
  id: '14-bucle-for-golpes-furia',
  tema: 'bucles',
  codigoInicial: `// Sandshrew usa Golpes Furia: un ataque que golpea varias veces.
// Cuántas, lo dice el movimiento; ya lo hemos sacado aquí:
const { veces } = movimiento;

// Completa la condición del for para golpear exactamente esas veces.
for (let golpe = 1; ____; golpe = golpe + 1) {
  golpear();
}
`,
  paramsMuestra: { veces: 3 },
  crearMundo(params) {
    const registro = [];
    const pokemon = crearPokemon('Sandshrew', {
      tipo: 'Tierra',
      vida: 100,
      ataque: 20,
    });
    const pokemonEnemigo = crearPokemon('Ekans', {
      tipo: 'Veneno',
      vida: 100,
      rival: true,
    });
    const movimiento = { nombre: 'Golpes Furia', veces: params.veces };
    return {
      variables: { pokemon, pokemonEnemigo, movimiento },
      acciones: {
        golpear: () => {
          pokemonEnemigo.vida -= pokemon.ataque;
          registro.push({
            clave: 'registro.zarpazo',
            params: {
              atacante: pokemon.nombre,
              defensor: pokemonEnemigo.nombre,
              dano: pokemon.ataque,
            },
          });
        },
      },
      registro,
    };
  },
  casos: [
    {
      descripcion: 'Golpes Furia de 2 golpes (100 − 2 × 20 = 60)',
      params: { veces: 2 },
      comprobar: (m) => m.variables.pokemonEnemigo.vida === 60,
    },
    {
      descripcion: 'Golpes Furia de 5 golpes: el rival cae justo a 0',
      params: { veces: 5 },
      comprobar: (m) => m.variables.pokemonEnemigo.vida === 0,
    },
  ],
};
