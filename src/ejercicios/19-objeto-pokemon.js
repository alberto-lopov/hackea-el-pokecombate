import { esEleccionValida } from './eleccion.js';

// Primer ejercicio de objetos (A.2.1 parcial). El alumno inventa su propio
// Pokémon como literal de objeto (nombre y tipo libres, ataque y la foto como
// URL en `sprite`) y lo mete en escena con entrarEnCombate: la acción lo
// coloca en mundo.variables (instantaneaCartas solo mira ahí) y deja su
// elección en el registro. El mundo arranca sin variables a propósito: la
// escena empieza vacía y la carta aparece cuando el alumno ejecuta (además,
// si existiera una variable inyectada `miPokemon`, su `const` daría error de
// redeclaración). Los stats que no rellena (vida, defensa…) los completa
// normalizarPokemon con los defaults al sacar la carta; la carta usa la URL
// de `sprite` para la foto y enseña el sprite de imagen rota si no carga.
// El texto vive en el catálogo i18n por id.
export default {
  id: '19-objeto-pokemon',
  tema: 'objetos',
  codigoInicial: `// ¡Inventa tu propio Pokémon! Un objeto agrupa en propiedades
// todos los datos de una misma cosa. Rellena los huecos:
// - nombre: el que tú quieras, entre comillas.
// - tipo: el tipo que le pegue, entre comillas.
// - ataque: un número mayor que 0.
// - sprite: la URL de su imagen, entre comillas (en internet:
//   clic derecho sobre una imagen → copiar su dirección).
const miPokemon = {
  nombre: ____,
  tipo: ____,
  ataque: ____,
  sprite: ____,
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
            params: { nombre: String(pokemon?.nombre ?? '?') },
          });
        },
      },
      registro,
    };
  },
  casos: [
    {
      descripcion: 'El Pokémon inventado entra en combate',
      comprobar: (m) => esEleccionValida(m.variables.elegido),
    },
  ],
};
