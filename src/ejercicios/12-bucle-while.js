import { crearPokemon } from '../dominio/pokemon.js';

// Primer ejercicio de bucles. El alumno completa la condición de un while que
// repite el golpe hasta tumbar al rival. Cada golpe resta el ataque de Pikachu a
// la vida del Meowth, así que la condición se reevalúa con la vida ya cambiada:
// ese es el corazón del while (la condición lee el dato vivo en cada vuelta; por
// eso aquí NO se desestructura la vida, que daría una foto fija y un bucle sin
// fin). Dos casos con vidas distintas fuerzan un bucle de verdad: una tanda fija
// de golpear() pasaría uno y fallaría el otro. La vida no se acota a 0 a
// propósito: pasarse de golpes la deja en negativo y el caso falla, lo que
// descarta el código que golpea de más. El texto vive en el catálogo i18n por id.
export default {
  id: '12-bucle-while',
  tema: 'bucles',
  codigoInicial: `// Pikachu no se rinde: golpea al Meowth de Team Rocket con
// golpear() una y otra vez hasta tumbarlo.
// Completa la condición del while: que se repita mientras la
// vida del rival sea mayor que 0.
while (____) {
  golpear();
}
`,
  paramsMuestra: { vida: 100 },
  crearMundo(params) {
    const registro = [];
    const pokemon = crearPokemon('Pikachu', {
      tipo: 'Eléctrico',
      vida: 100,
      ataque: 20,
    });
    const pokemonEnemigo = crearPokemon('Meowth', {
      tipo: 'Normal',
      vida: params.vida,
      rival: true,
    });
    return {
      variables: { pokemon, pokemonEnemigo },
      acciones: {
        // Cada golpe deja su entrada en el registro: en la carta del entrenador
        // el bucle se ve como una lista numerada de golpes, una por iteración.
        golpear: () => {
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
      descripcion: 'Meowth con 100 de vida (cinco golpes)',
      params: { vida: 100 },
      comprobar: (m) => m.variables.pokemonEnemigo.vida === 0,
    },
    {
      descripcion: 'Meowth con 60 de vida (tres golpes)',
      params: { vida: 60 },
      comprobar: (m) => m.variables.pokemonEnemigo.vida === 0,
    },
  ],
};
