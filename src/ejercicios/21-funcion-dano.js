import { crearPokemon } from '../dominio/pokemon.js';

// Tercer ejercicio de funciones: el valor de retorno. El alumno escribe la
// expresión tras el return (la fórmula del daño del ejercicio 06: ataque del
// atacante menos defensa del defensor) y las llamadas vienen prerrellenadas:
// el mismo cálculo se usa contra dos rivales con defensas distintas, que es
// lo que descarta devolver un número fijo. La acción golpear(objetivo, dano)
// aplica el resultado al mundo, así el retorno acaba visible en las barras de
// vida (código ↔ escena). Con dos rivales en escena, la variable única
// pokemonEnemigo de otros ejercicios deja paso a una por especie. El texto
// vive en el catálogo i18n por id.
export default {
  id: '21-funcion-dano',
  tema: 'funciones',
  codigoInicial: `// La fórmula del daño ya la conoces del ejercicio del daño del
// golpe: el ataque del que golpea menos la defensa del que lo
// recibe. Escríbela tras el return, usando los dos parámetros.
function calcularDano(atacante, defensor) {
  return ____;
}

// Esto ya está hecho: el mismo cálculo sirve contra cada rival.
golpear(koffing, calcularDano(pokemon, koffing));
golpear(ekans, calcularDano(pokemon, ekans));
`,
  paramsMuestra: { ataque: 55, defensas: [40, 25] },
  crearMundo(params) {
    const registro = [];
    const pokemon = crearPokemon('Pikachu', {
      tipo: 'Eléctrico',
      vida: 100,
      ataque: params.ataque,
    });
    const koffing = crearPokemon('Koffing', {
      tipo: 'Veneno',
      vida: 100,
      defensa: params.defensas[0],
      rival: true,
    });
    const ekans = crearPokemon('Ekans', {
      tipo: 'Veneno',
      vida: 100,
      defensa: params.defensas[1],
      rival: true,
    });
    return {
      variables: { pokemon, koffing, ekans },
      acciones: {
        // El daño llega del return del alumno: se coerciona a número antes de
        // empujarlo al registro (los params del registro son primitivos).
        golpear: (objetivo, dano) => {
          objetivo.vida -= dano;
          registro.push({
            clave: 'registro.golpe',
            params: {
              atacante: pokemon.nombre,
              defensor: String(objetivo?.nombre ?? '?'),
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
      descripcion: 'Ataque 55 contra defensas 40 y 25 (vidas 85 y 70)',
      params: { ataque: 55, defensas: [40, 25] },
      comprobar: (m) => m.variables.koffing.vida === 85 && m.variables.ekans.vida === 70,
    },
    {
      descripcion: 'Ataque 70 contra defensas 30 y 45 (vidas 60 y 75)',
      params: { ataque: 70, defensas: [30, 45] },
      comprobar: (m) => m.variables.koffing.vida === 60 && m.variables.ekans.vida === 75,
    },
  ],
};
