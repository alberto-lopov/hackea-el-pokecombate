import { crearPokemon } from '../dominio/pokemon.js';

// Ejercicio de condicionales: la solución debe discriminar entre dos
// escenarios. Por eso hay dos casos de prueba: curar cuando está malherido y
// NO gastar la poción cuando está en plena forma. Un código sin condición
// (que cure siempre) falla el segundo caso.
// El texto vive en el catálogo i18n por id.
export default {
  id: '07-condicional-pocion',
  tema: 'condicionales',
  codigoInicial: `// Cura a Charmander solo si está malherido.
// Ya hemos sacado su vida actual del Pokémon:
const { vida } = pokemon;

// Sustituye ____ por la condición: que vida sea menor que 20.
if (____) {
  usarPocion();
}
`,
  paramsMuestra: { vida: 15 },
  crearMundo(params) {
    const registro = [];
    const pokemon = crearPokemon('Charmander', {
      tipo: 'Fuego',
      vida: params.vida,
      vidaMaxima: 100,
      ataque: 52,
    });
    return {
      variables: { pokemon },
      acciones: {
        usarPocion: () => {
          pokemon.vida = pokemon.vidaMaxima;
          registro.push({ clave: 'registro.pocion', params: { nombre: pokemon.nombre } });
        },
      },
      registro,
    };
  },
  casos: [
    {
      descripcion: 'Charmander malherido (vida 15)',
      params: { vida: 15 },
      comprobar: (m) => m.variables.pokemon.vida === 100,
    },
    {
      descripcion: 'Charmander en plena forma (vida 90)',
      params: { vida: 90 },
      comprobar: (m) => m.variables.pokemon.vida === 90,
    },
  ],
};
