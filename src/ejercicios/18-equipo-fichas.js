import { crearPokemon } from '../dominio/pokemon.js';

// Cuarto ejercicio de estructuras de datos: map, el método que fabrica una
// lista NUEVA con lo que la función flecha devuelve para cada miembro. La
// ficha "Nombre (Tipo)" retoma la concatenación de textos del ejercicio del
// apodo (02). Dos casos con equipos distintos descartan escribir la lista a
// mano. La acción presentar guarda la lista resultante en el mundo
// (m.presentacion) para la validación y narra cada ficha; las fichas las
// construye el alumno, así que se coercionan a texto antes de narrarlas. El
// texto vive en el catálogo i18n por id.
export default {
  id: '18-equipo-fichas',
  tema: 'estructuras-datos',
  codigoInicial: `// Presenta a tu equipo: fabrica la lista de fichas "Nombre (Tipo)".
// map recorre la lista y construye una lista NUEVA con lo que la
// función flecha devuelve para cada miembro.
const fichas = equipo.map((miembro) => {
  return ____;
});

// Esto ya está hecho: se anuncian las fichas.
presentar(fichas);
`,
  paramsMuestra: {
    miembros: [
      ['Bulbasaur', 'Planta'],
      ['Charmander', 'Fuego'],
      ['Squirtle', 'Agua'],
    ],
  },
  crearMundo(params) {
    const registro = [];
    const presentacion = { fichas: null };
    const equipo = params.miembros.map(([nombre, tipo]) =>
      crearPokemon(nombre, { tipo, vida: 100 }),
    );
    return {
      variables: { equipo },
      acciones: {
        presentar: (fichas) => {
          presentacion.fichas = fichas;
          if (Array.isArray(fichas)) {
            for (const ficha of fichas) {
              registro.push({ clave: 'registro.presentacion', params: { ficha: String(ficha) } });
            }
          }
        },
      },
      registro,
      presentacion,
    };
  },
  casos: [
    {
      descripcion: 'Equipo de tres: tres fichas "Nombre (Tipo)"',
      params: {
        miembros: [
          ['Bulbasaur', 'Planta'],
          ['Charmander', 'Fuego'],
          ['Squirtle', 'Agua'],
        ],
      },
      comprobar: (m) =>
        Array.isArray(m.presentacion.fichas) &&
        m.presentacion.fichas.join('|') === 'Bulbasaur (Planta)|Charmander (Fuego)|Squirtle (Agua)',
    },
    {
      descripcion: 'Equipo de cuatro: la lista nueva crece con el equipo',
      params: {
        miembros: [
          ['Bulbasaur', 'Planta'],
          ['Charmander', 'Fuego'],
          ['Squirtle', 'Agua'],
          ['Pikachu', 'Eléctrico'],
        ],
      },
      comprobar: (m) =>
        Array.isArray(m.presentacion.fichas) &&
        m.presentacion.fichas.join('|') ===
          'Bulbasaur (Planta)|Charmander (Fuego)|Squirtle (Agua)|Pikachu (Eléctrico)',
    },
  ],
};
