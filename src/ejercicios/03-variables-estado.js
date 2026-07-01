import { crearPokemon } from '../dominio/pokemon.js';

// Ejercicio de tipos de datos: el booleano (true/false). El alumno marca con una
// bandera booleana si el Pokémon está envenenado. El dato tiene un propósito
// claro: ese sí/no es lo que más adelante decidirá si hay que usar el antídoto
// para curarlo, así que el ejercicio prepara directamente los condicionales del
// saber siguiente (un `if` que lee justamente este booleano).
// El texto (titulo, concepto, enunciado, exito, pista) vive en el catálogo i18n.
export default {
  id: '03-variables-estado',
  tema: 'variables',
  codigoInicial: `// Un ataque venenoso alcanza a Bulbasaur: queda envenenado.
// Para curarlo, el juego necesitará saber si debe usar el antídoto o no.
// Eso es un sí o un no: un booleano, que solo vale true (verdadero) o false (falso).
// 1. Marca su estado con el booleano que corresponde.
const envenenado = ____;

// Esto ya está hecho: guarda el estado en Bulbasaur.
// Más adelante, este dato decidirá si hay que aplicar el antídoto.
pokemon.envenenado = envenenado;
`,
  crearMundo() {
    const pokemon = crearPokemon('Bulbasaur', { tipo: 'Planta', vida: 100, ataque: 49 });
    return { variables: { pokemon }, acciones: {} };
  },
  casos: [
    {
      descripcion: 'Estado alterado',
      comprobar: (m) => m.variables.pokemon.envenenado === true,
    },
  ],
};
