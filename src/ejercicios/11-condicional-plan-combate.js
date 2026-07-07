import { crearPokemon } from '../dominio/pokemon.js';

// Quinto ejercicio de condicionales: operadores lógicos. La condición es
// compuesta: atacar solo si el ataque supera la defensa del rival Y ADEMÁS
// queda vida (un Pokémon debilitado no puede luchar). Tres casos fuerzan el &&
// de verdad: en uno se cumplen ambas, en los otros falla una distinta cada
// vez, así que una sola comparación (o unirlas con ||) falla algún caso. El
// texto vive en el catálogo i18n por id.
export default {
  id: '11-condicional-plan-combate',
  tema: 'condicionales',
  codigoInicial: `// Un buen entrenador no ataca a lo loco. Pikachu solo debe golpear
// si se cumplen las dos condiciones A LA VEZ:
//   1) su ataque supera la defensa del rival, y
//   2) a Pikachu le queda vida (mayor que 0).
const { ataque, vida } = pokemon;
const { defensa } = pokemonEnemigo;

// Une las dos comparaciones con && para completar la condición.
if (____) {
  golpear();
}
`,
  paramsMuestra: { ataque: 55, vida: 30 },
  crearMundo(params) {
    const registro = [];
    const pokemon = crearPokemon('Pikachu', {
      tipo: 'Eléctrico',
      vida: params.vida,
      ataque: params.ataque,
    });
    const pokemonEnemigo = crearPokemon('Meowth', {
      tipo: 'Normal',
      vida: 100,
      defensa: 40,
      rival: true,
    });
    return {
      variables: { pokemon, pokemonEnemigo },
      acciones: {
        golpear: () => {
          pokemonEnemigo.vida = 0;
          registro.push({
            clave: 'registro.golpeDebilita',
            params: { atacante: pokemon.nombre, defensor: pokemonEnemigo.nombre },
          });
        },
      },
      registro,
    };
  },
  casos: [
    {
      descripcion: 'Se cumplen las dos: ataque 55 > 40 y vida 30 > 0',
      params: { ataque: 55, vida: 30 },
      comprobar: (m) => m.variables.pokemonEnemigo.vida === 0,
    },
    {
      descripcion: 'Su defensa aguanta tu ataque (30 < 40): no debes golpear',
      params: { ataque: 30, vida: 30 },
      comprobar: (m) => m.variables.pokemonEnemigo.vida === 100,
    },
    {
      descripcion: 'Pikachu está debilitado (vida 0): no puede golpear',
      params: { ataque: 55, vida: 0 },
      comprobar: (m) => m.variables.pokemonEnemigo.vida === 100,
    },
  ],
};
