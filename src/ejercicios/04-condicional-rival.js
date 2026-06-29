import { crearPokemon } from '../dominio/pokemon.js';

// Ejercicio de condicionales con un rival en escena. Como en el de la poción,
// hay dos casos para forzar la condición: golpear cuando tu ataque supera la
// defensa del rival y NO golpear cuando no la supera. Llamar a golpear() sin
// condición falla el segundo caso. El andamiaje prerrellena una desestructuración
// para que el alumno vea de dónde salen los datos y solo escriba la comparación.
export default {
  id: '04-condicional-rival',
  concepto: 'Condicionales',
  saber: 'PRYC.2.A.1.2',
  titulo: 'Plantar cara a Team Rocket',
  enunciado:
    'Un Meowth del Team Rocket (pokemonEnemigo) te corta el paso. El código ya saca tu ataque y su defensa; golpéalo solo si tu ataque supera su defensa. Completa la condición.',
  codigoInicial: `// Te enfrentas al pokemonEnemigo: un Meowth de Team Rocket.
// Ya hemos sacado de cada Pokémon el dato que necesitas:
const { ataque } = pokemon;
const { defensa } = pokemonEnemigo;

// Golpéalo solo si tu ataque supera su defensa. Completa la condición.
if (____) {
  golpear();
}
`,
  exito: '¡Toma! Has dejado fuera de combate al Meowth del Team Rocket.',
  pista: 'La condición es: ataque > defensa.',
  paramsMuestra: { ataque: 55 },
  crearMundo(params) {
    const pokemon = crearPokemon('Pikachu', {
      tipo: 'Eléctrico',
      vida: 100,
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
        },
      },
    };
  },
  casos: [
    {
      descripcion: 'Tu ataque supera su defensa (55 > 40)',
      params: { ataque: 55 },
      comprobar: (m) => m.variables.pokemonEnemigo.vida === 0,
    },
    {
      descripcion: 'Tu ataque no supera su defensa (30 < 40)',
      params: { ataque: 30 },
      comprobar: (m) => m.variables.pokemonEnemigo.vida === 100,
    },
  ],
};
