import { esEleccionValida } from './especies.js';

// Segundo ejercicio de objetos (A.2.1 parcial): la clase como molde y el
// constructor. El alumno completa el constructor (guardar tipo y ataque en
// this) y fabrica DOS Pokémon con new desde la misma clase: que del mismo
// molde salgan dos objetos distintos es la idea central que el ejercicio hace
// visible (dos cartas aliadas). Exigir especies distintas descarta el copiar y
// pegar la misma llamada y hace que las dos cartas se diferencien. La acción
// entrarEnCombate acumula los elegidos en mundo.variables con claves
// correlativas (elegido1, elegido2…) y narra cada elección en el registro,
// igual que en el 10. El texto vive en el catálogo i18n por id.
export default {
  id: '11-clase-pokemon',
  tema: 'objetos',
  codigoInicial: `// Una clase es el molde con el que se fabrican objetos: el
// constructor recibe los datos y los guarda en el objeto (this).
class Pokemon {
  constructor(mote, nombre, tipo, ataque) {
    this.mote = mote;
    this.nombre = nombre;
    // Completa: guarda también el tipo y el ataque.
    this.____ = ____;
    this.____ = ____;
  }
}

// Fabrica DOS Pokémon con new, de especies distintas de la
// lista del enunciado (mote, especie y tipo entre comillas).
const primero = new Pokemon(____, ____, ____, ____);
const segundo = new Pokemon(____, ____, ____, ____);

// Esto ya está hecho: tus Pokémon saltan al combate.
entrarEnCombate(primero);
entrarEnCombate(segundo);
`,
  crearMundo() {
    const registro = [];
    const variables = {};
    let contador = 0;
    return {
      variables,
      acciones: {
        entrarEnCombate: (pokemon) => {
          contador += 1;
          variables['elegido' + contador] = pokemon;
          registro.push({
            clave: 'registro.eleccion',
            params: { nombre: String(pokemon?.mote ?? pokemon?.nombre ?? '?') },
          });
        },
      },
      registro,
    };
  },
  casos: [
    {
      descripcion: 'Dos Pokémon de especies distintas salen del mismo molde',
      comprobar: (m) => {
        const { elegido1, elegido2 } = m.variables;
        return (
          esEleccionValida(elegido1) &&
          esEleccionValida(elegido2) &&
          elegido1.nombre !== elegido2.nombre
        );
      },
    },
  ],
};
