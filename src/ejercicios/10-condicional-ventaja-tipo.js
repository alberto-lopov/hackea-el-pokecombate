import { crearPokemon } from '../dominio/pokemon.js';

// Cuarto ejercicio de condicionales: la cadena if / else if / else. La
// efectividad entre tipos (Agua supereficaz contra Fuego, poco eficaz contra
// Planta, normal contra el resto) es el caso de cadena más natural del
// universo Pokémon. La primera rama viene resuelta como ejemplo trabajado; el
// alumno completa la comparación de la segunda (=== con texto) y los
// multiplicadores. Tres casos (un rival de cada grupo) obligan a que la
// cadena entera esté bien: la rama de ejemplo no basta. El texto vive en el
// catálogo i18n por id.
export default {
  id: '10-condicional-ventaja-tipo',
  tema: 'condicionales',
  codigoInicial: `// Squirtle es de tipo Agua: su daño depende del tipo del rival.
// Contra Fuego es supereficaz (multiplicador 2), contra Planta es
// poco eficaz (multiplicador 0.5) y contra el resto, normal (1).
const { tipo } = pokemonEnemigo;

// La primera comparación ya está hecha; completa la cadena.
let multiplicador;
if (tipo === "Fuego") {
  multiplicador = 2;
} else if (____) {
  multiplicador = ____;
} else {
  multiplicador = ____;
}

// Esto ya está hecho: el ataque usa tu multiplicador.
atacar(multiplicador);
`,
  paramsMuestra: { especie: 'Vulpix', tipo: 'Fuego' },
  crearMundo(params) {
    const registro = [];
    const pokemon = crearPokemon('Squirtle', {
      tipo: 'Agua',
      vida: 100,
      ataque: 40,
    });
    const pokemonEnemigo = crearPokemon(params.especie, {
      tipo: params.tipo,
      vida: 100,
      rival: true,
    });
    return {
      variables: { pokemon, pokemonEnemigo },
      acciones: {
        // El daño aplica el multiplicador que decidió la cadena del alumno; la
        // narración usa las frases canónicas de eficacia según su valor.
        atacar: (multiplicador) => {
          const dano = pokemon.ataque * multiplicador;
          pokemonEnemigo.vida -= dano;
          const clave =
            multiplicador > 1
              ? 'registro.golpeEficaz'
              : multiplicador < 1
                ? 'registro.golpePocoEficaz'
                : 'registro.golpe';
          registro.push({
            clave,
            params: {
              atacante: pokemon.nombre,
              defensor: pokemonEnemigo.nombre,
              dano: Number(dano),
            },
          });
        },
      },
      registro,
    };
  },
  casos: [
    {
      descripcion: 'Rival de Fuego (Vulpix): daño doble (40 × 2)',
      params: { especie: 'Vulpix', tipo: 'Fuego' },
      comprobar: (m) => m.variables.pokemonEnemigo.vida === 20,
    },
    {
      descripcion: 'Rival de Planta (Oddish): daño a la mitad (40 × 0.5)',
      params: { especie: 'Oddish', tipo: 'Planta' },
      comprobar: (m) => m.variables.pokemonEnemigo.vida === 80,
    },
    {
      descripcion: 'Rival de otro tipo (Koffing, Veneno): daño normal (40 × 1)',
      params: { especie: 'Koffing', tipo: 'Veneno' },
      comprobar: (m) => m.variables.pokemonEnemigo.vida === 60,
    },
  ],
};
