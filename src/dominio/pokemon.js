// Crea un Pokémon con sus estadísticas. Es un objeto plano a propósito: el
// alumno lee y modifica sus propiedades directamente (pokemon.ataque = 100),
// que es justo lo que se quiere practicar con las variables.
export function crearPokemon(
  nombre,
  { tipo = 'Normal', vida = 100, vidaMaxima = 100, ataque = 50, defensa = 50 } = {},
) {
  return { nombre, tipo, vida, vidaMaxima, ataque, defensa };
}
