import { esEleccionValida } from './especies.js';

// Primer ejercicio de objetos (A.2.1 parcial). El alumno crea su propio
// Pokémon como literal de objeto y lo mete en escena con entrarEnCombate: la
// acción lo coloca en mundo.variables (instantaneaCartas solo mira ahí) y deja
// su elección en el registro. El mundo arranca sin variables a propósito: la
// escena empieza vacía y la carta aparece cuando el alumno ejecuta (además, si
// existiera una variable inyectada `miPokemon`, su `const` daría error de
// redeclaración). Los stats que no rellena (vida, defensa…) los completa
// normalizarPokemon con los defaults al sacar la carta. La especie se elige de
// la lista curada (ver especies.js); el mote es libre y la carta lo pinta en
// grande con la especie debajo. El texto vive en el catálogo i18n por id.
export default {
  id: '10-objeto-pokemon',
  tema: 'objetos',
  codigoInicial: `// ¡Crea tu propio Pokémon! Un objeto agrupa en propiedades
// todos los datos de una misma cosa. Rellena los huecos:
// - mote: el nombre que tú le pongas, entre comillas.
// - nombre: su especie, una de la lista del enunciado,
//   entre comillas.
// - tipo: su tipo, entre comillas (por ejemplo "Fuego").
// - ataque: un número mayor que 0.
const miPokemon = {
  mote: ____,
  nombre: ____,
  tipo: ____,
  ataque: ____,
};

// Esto ya está hecho: tu Pokémon salta al combate.
entrarEnCombate(miPokemon);
`,
  crearMundo() {
    const registro = [];
    const variables = {};
    return {
      variables,
      acciones: {
        // Registra al elegido en el mundo para que se pinte como carta y
        // comprobar lo lea. El nombre del registro viene del objeto del
        // alumno, así que se coerciona a primitivo antes de empujarlo.
        entrarEnCombate: (pokemon) => {
          variables.elegido = pokemon;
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
      descripcion: 'El Pokémon creado entra en combate',
      comprobar: (m) => esEleccionValida(m.variables.elegido),
    },
  ],
};
