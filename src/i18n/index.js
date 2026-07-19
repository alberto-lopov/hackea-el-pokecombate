import { idiomaActual, IDIOMA_POR_DEFECTO } from '../estado/idioma.js';
import es from './es.js';
import en from './en.js';

// Resolutor de texto dependiente del idioma activo (ver estado/idioma.js). Lee
// del catálogo del idioma en curso y, si falta una clave, cae al idioma por
// defecto. Todo el texto visible pasa por aquí para que añadir un idioma sea
// solo añadir un catálogo, sin tocar las vistas.
const catalogos = { es, en };

function catalogo(idioma) {
  return catalogos[idioma] ?? catalogos[IDIOMA_POR_DEFECTO];
}

// Baja por una ruta de puntos: 'interfaz.lista.titulo'.
function bajar(objeto, ruta) {
  return ruta.split('.').reduce((nodo, clave) => nodo?.[clave], objeto);
}

// Sustituye los marcadores {clave} por el valor correspondiente de params.
// Un marcador sin valor se deja tal cual, para que el hueco se vea en pantalla.
function interpolar(plantilla, params) {
  if (!params) return plantilla;
  return plantilla.replace(/\{(\w+)\}/g, (coincidencia, clave) =>
    clave in params ? String(params[clave]) : coincidencia,
  );
}

// Traduce una clave de interfaz/errores. Si no existe en ningún catálogo
// devuelve la propia clave, para que el fallo sea visible en desarrollo en vez
// de pintar un hueco vacío.
export function t(clave, params) {
  const valor = bajar(catalogo(idiomaActual()), clave) ?? bajar(catalogo(IDIOMA_POR_DEFECTO), clave);
  if (typeof valor !== 'string') return clave;
  return interpolar(valor, params);
}

// Título de un tema por su identificador (ver indice.js). Va aparte de t() para
// mantener el mismo patrón que textoEjercicio() y no acoplar el slug a la ruta
// por puntos.
export function tituloTema(tema) {
  const temas = catalogo(idiomaActual()).temas ?? catalogo(IDIOMA_POR_DEFECTO).temas;
  return temas?.[tema] ?? tema;
}

// Bundle de texto de un ejercicio (titulo, concepto, enunciado, exito, pista)
// en el idioma activo. Devuelve {} si el ejercicio no tiene texto, para que
// quien llama use sus propios genéricos.
export function textoEjercicio(id) {
  const ejercicios = catalogo(idiomaActual()).ejercicios ?? {};
  const porDefecto = catalogo(IDIOMA_POR_DEFECTO).ejercicios ?? {};
  return ejercicios[id] ?? porDefecto[id] ?? {};
}
