// Validación del Pokémon que construye el alumno en los ejercicios de objetos
// (22 y 23). El Pokémon es inventado de arriba abajo: nombre y tipo libres,
// ataque numérico y la foto como URL externa en `sprite`. La carta carga esa
// URL tal cual (contenido que trae el alumno, como cualquier imagen que abre
// su navegador) y muestra un sprite propio de "imagen rota" si no responde,
// así que aquí solo se comprueba la forma: que sea un enlace http(s). Los
// huecos ____ sin sustituir en los campos de texto también se rechazan.
const HUECO = /^_+$/;

function esTextoRellenado(valor) {
  return typeof valor === 'string' && valor.trim().length > 0 && !HUECO.test(valor.trim());
}

function esUrlDeImagen(valor) {
  return typeof valor === 'string' && /^https?:\/\/\S+$/.test(valor.trim());
}

export function esEleccionValida(pokemon) {
  return (
    Boolean(pokemon) &&
    typeof pokemon === 'object' &&
    esTextoRellenado(pokemon.nombre) &&
    esTextoRellenado(pokemon.tipo) &&
    Number.isFinite(pokemon.ataque) &&
    pokemon.ataque > 0 &&
    esUrlDeImagen(pokemon.sprite)
  );
}
