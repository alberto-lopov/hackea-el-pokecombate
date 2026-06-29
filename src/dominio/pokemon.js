// Crea un Pokémon con sus estadísticas. Es un objeto plano a propósito: el
// alumno lee y modifica sus propiedades directamente (pokemon.ataque = 100),
// que es justo lo que se quiere practicar con las variables.
export function crearPokemon(
  nombre,
  { tipo = 'Normal', vida = 100, vidaMaxima = 100, ataque = 50, defensa = 50 } = {},
) {
  return { nombre, tipo, vida, vidaMaxima, ataque, defensa };
}

// Reconoce si un valor del "mundo" de un ejercicio es un Pokémon, para decidir
// qué variables se muestran como cartas en la escena de combate.
export function esPokemon(valor) {
  return Boolean(valor) && typeof valor === 'object' && 'nombre' in valor && 'ataque' in valor;
}
