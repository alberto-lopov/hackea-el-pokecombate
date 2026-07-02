// Crea un Pokémon con sus estadísticas. Es un objeto plano a propósito: el
// alumno lee y modifica sus propiedades directamente (pokemon.ataque = 100),
// que es justo lo que se quiere practicar con las variables.
export function crearPokemon(
  nombre,
  { tipo = 'Normal', vida = 100, vidaMaxima = 100, ataque = 50, defensa = 50, rival = false } = {},
) {
  // `rival` distingue a los Pokémon enemigos (Team Rocket) para pintarlos
  // diferente en la escena de combate.
  return { nombre, tipo, vida, vidaMaxima, ataque, defensa, rival };
}

// Reconoce si un valor del "mundo" de un ejercicio es un Pokémon, para decidir
// qué variables se muestran como cartas en la escena de combate.
export function esPokemon(valor) {
  return Boolean(valor) && typeof valor === 'object' && 'nombre' in valor && 'ataque' in valor;
}

// Completa un Pokémon "a medio hacer" con los valores por defecto de
// crearPokemon, conservando los campos que ya traiga (incluidos los extra,
// como mote o grito). Pensado para los objetos que defina el propio alumno en
// los ejercicios de POO, que pueden venir sin vida, tipo o defensa: así las
// cartas siempre reciben un Pokémon completo que pintar.
export function normalizarPokemon(datos) {
  return { ...crearPokemon(datos.nombre, datos), ...datos };
}
