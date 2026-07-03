// Especies elegibles para los Pokémon que crea el alumno (ejercicios de
// objetos). La lista está curada: todas tienen artwork oficial en PokéAPI, así
// que la carta carga la foto por nombre con el mecanismo de siempre y no hay
// fuentes de imagen nuevas que justificar. El alumno inventa el mote; la
// especie se elige de aquí (los `comprobar` la validan) para que su Pokémon
// nunca se quede sin foto.
export const ESPECIES = ['Eevee', 'Squirtle', 'Charmander', 'Bulbasaur', 'Gengar', 'Dratini', 'Snorlax', 'Jigglypuff'];

const HUECO = /^_+$/;

function esTextoRellenado(valor) {
  return typeof valor === 'string' && valor.trim().length > 0 && !HUECO.test(valor.trim());
}

// Valida el Pokémon construido por el alumno: especie de la lista, mote y tipo
// escritos de verdad (no vacíos ni huecos ____) y un ataque numérico positivo.
export function esEleccionValida(pokemon) {
  return (
    Boolean(pokemon) &&
    typeof pokemon === 'object' &&
    ESPECIES.includes(pokemon.nombre) &&
    esTextoRellenado(pokemon.mote) &&
    esTextoRellenado(pokemon.tipo) &&
    Number.isFinite(pokemon.ataque) &&
    pokemon.ataque > 0
  );
}
