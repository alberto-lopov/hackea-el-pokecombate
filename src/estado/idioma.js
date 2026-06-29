// Idioma activo de la interfaz, persistido en localStorage. Mismo patrón
// observable que progreso.js: mantiene un valor en memoria, lo reescribe en cada
// cambio y avisa a los oyentes para que las vistas que muestran texto se
// repinten. De momento solo hay un idioma (español); el store existe para que
// añadir un selector y un segundo idioma sea trivial y no haya que recablear las
// vistas. Ver [[i18n]].
const CLAVE_IDIOMA = 'pokemon-idioma';

export const IDIOMAS = ['es'];
export const IDIOMA_POR_DEFECTO = 'es';

function cargar() {
  try {
    const guardado = localStorage.getItem(CLAVE_IDIOMA);
    return IDIOMAS.includes(guardado) ? guardado : IDIOMA_POR_DEFECTO;
  } catch {
    return IDIOMA_POR_DEFECTO;
  }
}

let actual = cargar();

// Oyentes a los que avisar cuando el idioma cambia, para repintar las vistas.
const oyentes = new Set();

export function suscribir(oyente) {
  oyentes.add(oyente);
  return () => oyentes.delete(oyente);
}

export function idiomaActual() {
  return actual;
}

// Cambia el idioma activo (validándolo), lo persiste y avisa a los oyentes.
// Ignora un idioma no soportado en vez de romper.
export function cambiarIdioma(idioma) {
  if (!IDIOMAS.includes(idioma) || idioma === actual) return;
  actual = idioma;
  try {
    localStorage.setItem(CLAVE_IDIOMA, idioma);
  } catch {
    // Sin almacenamiento (p. ej. en tests Node) el cambio vive solo en memoria.
  }
  for (const oyente of oyentes) oyente();
}
