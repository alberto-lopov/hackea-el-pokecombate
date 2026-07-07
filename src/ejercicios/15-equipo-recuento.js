import { crearPokemon } from '../dominio/pokemon.js';

// Primer ejercicio de estructuras de datos: el equipo Pokémon como lista que
// se recorre con un for, contando los que cumplen una condición (debilitados,
// vida 0). El equipo se inyecta como variable del mundo: la lista es el
// objeto de estudio y sus miembros son las cartas de la escena. Dos casos con
// equipos de tamaño y bajas distintas fuerzan el recorrido completo: un
// recuento escrito a mano falla el otro caso. La acción informar deja el
// total en el mundo (m.informe) para que comprobar lo lea, y lo narra en el
// registro. El texto vive en el catálogo i18n por id.
const ESPECIES = [
  ['Bulbasaur', 'Planta'],
  ['Charmander', 'Fuego'],
  ['Squirtle', 'Agua'],
  ['Pikachu', 'Eléctrico'],
];

export default {
  id: '15-equipo-recuento',
  tema: 'estructuras-datos',
  codigoInicial: `// La batalla ha sido dura y tu equipo es una lista de Pokémon.
// Cuenta cuántos están debilitados (vida igual a 0).
let debilitados = 0;

// Recorre la lista: equipo.length es cuántos Pokémon hay y
// equipo[i] es el que ocupa la posición i (la primera es la 0).
for (let i = 0; i < equipo.length; i = i + 1) {
  if (____) {
    debilitados = ____;
  }
}

// Esto ya está hecho: comunica el recuento.
informar(debilitados);
`,
  paramsMuestra: { vidas: [0, 34, 100] },
  crearMundo(params) {
    const registro = [];
    const informe = { debilitados: null };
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
        // El recuento lo calcula el alumno: se coerciona a número por si acaso
        // y se guarda para la validación además de narrarse.
        informar: (cantidad) => {
          informe.debilitados = Number(cantidad);
          registro.push({ clave: 'registro.recuento', params: { cantidad: Number(cantidad) } });
        },
      },
      registro,
      informe,
    };
  },
  casos: [
    {
      descripcion: 'Equipo de tres con un debilitado',
      params: { vidas: [0, 34, 100] },
      comprobar: (m) => m.informe.debilitados === 1,
    },
    {
      descripcion: 'Equipo de cuatro con dos debilitados',
      params: { vidas: [0, 52, 0, 78] },
      comprobar: (m) => m.informe.debilitados === 2,
    },
  ],
};
