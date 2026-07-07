import { crearPokemon } from '../dominio/pokemon.js';

// Tercer ejercicio de estructuras de datos: el mismo recorrido, pero con el
// método de iteración forEach (la lista se recorre sola, sin contador ni
// condición). La función flecha viene prerrellenada, el alumno solo escribe
// el cuerpo: curar a cada miembro. Dos casos con equipos de tamaño distinto
// descartan curar uno a uno por posición. Curar restaura la vida al máximo,
// visible en las barras de todas las cartas. El texto vive en el catálogo
// i18n por id.
const ESPECIES = [
  ['Bulbasaur', 'Planta'],
  ['Charmander', 'Fuego'],
  ['Squirtle', 'Agua'],
  ['Pikachu', 'Eléctrico'],
];

export default {
  id: '17-equipo-centro-pokemon',
  tema: 'estructuras-datos',
  codigoInicial: `// El equipo llega al Centro Pokémon con la vida tocada y la
// enfermera los atiende de uno en uno. forEach recorre la lista
// y ejecuta la función flecha una vez por miembro, entregándotelo
// en cada vuelta. Cura a cada miembro con curar(...).
equipo.forEach((miembro) => {
  ____;
});
`,
  paramsMuestra: { vidas: [40, 15, 70] },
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
        curar: (pokemon) => {
          pokemon.vida = pokemon.vidaMaxima;
          registro.push({
            clave: 'registro.curacion',
            params: { nombre: String(pokemon?.nombre ?? '?') },
          });
        },
      },
      registro,
    };
  },
  casos: [
    {
      descripcion: 'Equipo de tres, todos curados al máximo',
      params: { vidas: [40, 15, 70] },
      comprobar: (m) => m.variables.equipo.every((pokemon) => pokemon.vida === pokemon.vidaMaxima),
    },
    {
      descripcion: 'Equipo de cuatro, todos curados al máximo',
      params: { vidas: [25, 60, 5, 80] },
      comprobar: (m) => m.variables.equipo.every((pokemon) => pokemon.vida === pokemon.vidaMaxima),
    },
  ],
};
