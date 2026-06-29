import { crearPokemon } from '../dominio/pokemon.js';

// Ejercicio de condicionales: la solución debe discriminar entre dos
// escenarios. Por eso hay dos casos de prueba: curar cuando está malherido y
// NO gastar la poción cuando está en plena forma. Un código sin condición
// (que cure siempre) falla el segundo caso.
export default {
  id: '03-condicional-pocion',
  concepto: 'Condicionales',
  saber: 'PRYC.2.A.1.2',
  titulo: 'La poción justa',
  enunciado:
    'Solo debes curar a Charmander si está malherido. Si su vida es menor que 20, usa una poción con usarPocion(). Si no, no hagas nada.',
  codigoInicial: '// Si la vida de Charmander es menor que 20, úsale una poción\n',
  exito: '¡Bien pensado! Charmander solo gasta la poción cuando de verdad la necesita.',
  pista: 'Usa un if con la condición pokemon.vida < 20 y, dentro, llama a usarPocion().',
  paramsMuestra: { vida: 15 },
  crearMundo(params) {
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
        },
      },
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
