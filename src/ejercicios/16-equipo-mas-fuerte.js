import { crearPokemon } from '../dominio/pokemon.js';

// Segundo ejercicio de estructuras de datos: la búsqueda del máximo, el otro
// recorrido clásico con bucle. Se guarda un candidato (el primero de la
// lista) y se releva cada vez que un miembro lo supera en ataque. Dos casos
// con el más fuerte en posiciones distintas descartan elegir una posición a
// dedo. La acción elegir deja al elegido en el mundo (m.eleccion) para que
// comprobar lo lea, y narra la elección. El texto vive en el catálogo i18n
// por id.
const ESPECIES = [
  ['Bulbasaur', 'Planta'],
  ['Charmander', 'Fuego'],
  ['Squirtle', 'Agua'],
  ['Pikachu', 'Eléctrico'],
];

export default {
  id: '16-equipo-mas-fuerte',
  tema: 'estructuras-datos',
  codigoInicial: `// Hay que elegir quién abre el siguiente combate: el de más ataque.
// Empezamos suponiendo que es el primero de la lista:
let masFuerte = equipo[0];

// Recorre el resto: si el de la posición i supera al candidato,
// pasa a ser el nuevo masFuerte. Completa la comparación y el relevo.
for (let i = 1; i < equipo.length; i = i + 1) {
  if (____) {
    masFuerte = ____;
  }
}

// Esto ya está hecho: el elegido sale a combatir.
elegir(masFuerte);
`,
  paramsMuestra: { ataques: [49, 52, 65] },
  crearMundo(params) {
    const registro = [];
    const eleccion = { pokemon: null };
    const equipo = params.ataques.map((ataque, posicion) =>
      crearPokemon(ESPECIES[posicion][0], {
        tipo: ESPECIES[posicion][1],
        vida: 100,
        ataque,
      }),
    );
    return {
      variables: { equipo },
      acciones: {
        elegir: (pokemon) => {
          eleccion.pokemon = pokemon;
          registro.push({
            clave: 'registro.eleccion',
            params: { nombre: String(pokemon?.nombre ?? '?') },
          });
        },
      },
      registro,
      eleccion,
    };
  },
  casos: [
    {
      descripcion: 'El más fuerte es el último (Squirtle, ataque 65)',
      params: { ataques: [49, 52, 65] },
      comprobar: (m) => m.eleccion.pokemon?.nombre === 'Squirtle',
    },
    {
      descripcion: 'El más fuerte es el primero (Bulbasaur, ataque 70)',
      params: { ataques: [70, 52, 48] },
      comprobar: (m) => m.eleccion.pokemon?.nombre === 'Bulbasaur',
    },
  ],
};
