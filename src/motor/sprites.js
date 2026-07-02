// Obtiene la URL del sprite de un Pokémon desde PokéAPI, con caché en memoria
// para no repetir peticiones. Si la red falla, devuelve null y la interfaz
// sigue funcionando sin imagen (el ejercicio no depende del sprite).
const cache = new Map();

// Sprite del entrenador (Red) para la carta del entrenador. Es una URL fija de
// Pokémon Showdown porque PokéAPI no sirve sprites de entrenadores. Si la
// imagen no carga, la carta muestra el hueco vacío, como con los Pokémon.
export const SPRITE_ENTRENADOR = 'https://play.pokemonshowdown.com/sprites/trainers/red.png';

export async function obtenerSprite(nombre) {
  const clave = nombre.toLowerCase();
  if (cache.has(clave)) return cache.get(clave);

  try {
    const respuesta = await fetch(`https://pokeapi.co/api/v2/pokemon/${clave}`);
    if (!respuesta.ok) throw new Error('Respuesta no válida de PokéAPI');
    const datos = await respuesta.json();
    const url =
      datos.sprites?.other?.['official-artwork']?.front_default ??
      datos.sprites?.front_default ??
      null;
    cache.set(clave, url);
    return url;
  } catch {
    cache.set(clave, null);
    return null;
  }
}
