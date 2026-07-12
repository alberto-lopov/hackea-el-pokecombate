import { crearPokemon } from '../dominio/pokemon.js';

// Segundo ejercicio de funciones: el parámetro generaliza. El alumno completa
// atender(pokemon) (la condición y la llamada a darPocion) y el recorrido
// viene prerrellenado: un forEach ya aprendido (s. 9) pasa revista al equipo
// llamando a atender con cada miembro, y de paso muestra que el argumento
// (`miembro` fuera) se recibe dentro con otro nombre (`pokemon`). Dos casos
// con los malheridos en posiciones y cantidades distintas descartan curar por
// posición o curar a todos sin condición: la poción solo va a quien tiene la
// vida por debajo de 30. El texto vive en el catálogo i18n por id.
const ESPECIES = [
  ['Bulbasaur', 'Planta'],
  ['Charmander', 'Fuego'],
  ['Squirtle', 'Agua'],
  ['Pikachu', 'Eléctrico'],
];

export default {
  id: '20-funcion-botiquin',
  tema: 'funciones',
  codigoInicial: `// El equipo vuelve tocado y quedan pocas pociones. Define la
// función atender: da una poción a un Pokémon con darPocion(...)
// solo si su vida es menor que 30.
function atender(pokemon) {
  if (____) {
    ____;
  }
}

// Esto ya está hecho: pasas revista al equipo, uno a uno.
equipo.forEach((miembro) => {
  atender(miembro);
});
`,
  paramsMuestra: { vidas: [80, 20, 55] },
  crearMundo(params) {
    const registro = [];
    const equipo = params.vidas.map((vida, posicion) =>
      crearPokemon(ESPECIES[posicion][0], {
        tipo: ESPECIES[posicion][1],
        vida,
        vidaMaxima: 100,
      }),
    );
    return {
      variables: { equipo },
      acciones: {
        darPocion: (pokemon) => {
          pokemon.vida = pokemon.vidaMaxima;
          registro.push({
            clave: 'registro.pocion',
            params: { nombre: String(pokemon?.nombre ?? '?') },
          });
        },
      },
      registro,
    };
  },
  casos: [
    {
      descripcion: 'Solo el segundo está malherido (80, 20, 55 → 80, 100, 55)',
      params: { vidas: [80, 20, 55] },
      comprobar: (m) =>
        m.variables.equipo.every((pokemon, posicion) => pokemon.vida === [80, 100, 55][posicion]),
    },
    {
      descripcion: 'Malheridos el primero y el tercero (10, 90, 25, 60 → 100, 90, 100, 60)',
      params: { vidas: [10, 90, 25, 60] },
      comprobar: (m) =>
        m.variables.equipo.every((pokemon, posicion) => pokemon.vida === [100, 90, 100, 60][posicion]),
    },
  ],
};
