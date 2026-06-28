// Obtiene la URL del sprite de un Pokémon desde PokéAPI, con caché en memoria
// para no repetir peticiones. Si la red falla, devuelve null y la interfaz
// sigue funcionando sin imagen (el ejercicio no depende del sprite).
const cache = new Map();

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
