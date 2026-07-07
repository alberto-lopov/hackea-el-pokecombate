import { crearPokemon } from '../dominio/pokemon.js';

// Tercer ejercicio de condicionales: la alternativa de dos ramas (if/else),
// que 07 y 08 no trabajan (su if actúa o no actúa). Aquí las DOS ramas hacen
// algo: curar si está malherido, atacar si no. El alumno completa la condición
// y coloca una acción en cada rama; los dos casos comprueban a la vez el
// efecto esperado y la ausencia del contrario, así que curar siempre, atacar
// siempre o hacer ambas cosas falla algún caso. El texto vive en el catálogo
// i18n por id.
export default {
  id: '09-condicional-curar-atacar',
  tema: 'condicionales',
  codigoInicial: `// Bulbasaur se enfrenta a un Meowth de Team Rocket y tú decides:
// si está malherido (vida menor que 40), cúralo con usarPocion();
// si no, aprovecha y ataca con atacar().
const { vida } = pokemon;

// Completa la condición y pon en cada rama la acción que toca.
if (____) {
  ____;
} else {
  ____;
}
`,
  paramsMuestra: { vida: 25 },
  crearMundo(params) {
    const registro = [];
    const pokemon = crearPokemon('Bulbasaur', {
      tipo: 'Planta',
      vida: params.vida,
      vidaMaxima: 100,
      ataque: 49,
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
        usarPocion: () => {
          pokemon.vida = pokemon.vidaMaxima;
          registro.push({ clave: 'registro.pocion', params: { nombre: pokemon.nombre } });
        },
        atacar: () => {
          pokemonEnemigo.vida -= pokemon.ataque;
          registro.push({
            clave: 'registro.golpe',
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
      descripcion: 'Bulbasaur malherido (vida 25): cura y no ataca',
      params: { vida: 25 },
      comprobar: (m) => m.variables.pokemon.vida === 100 && m.variables.pokemonEnemigo.vida === 100,
    },
    {
      descripcion: 'Bulbasaur en forma (vida 80): ataca y no gasta la poción',
      params: { vida: 80 },
      comprobar: (m) => m.variables.pokemon.vida === 80 && m.variables.pokemonEnemigo.vida === 51,
    },
  ],
};
