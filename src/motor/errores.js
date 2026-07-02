import { t } from '../i18n/index.js';

// Traduce los errores de JavaScript a mensajes en clave Pokémon, para que el
// alumno novel no se enfrente a la jerga cruda del lenguaje. Es una capa fina:
// reconoce los errores más habituales y deja el resto con un mensaje genérico.
// Decide la clave del mensaje; el texto vive en el catálogo i18n (ver
// i18n/es.js → errores) para que se traduzca con el resto de la interfaz.
export function traducirError(error) {
  if (error instanceof SyntaxError) {
    return t('errores.sintaxis');
  }

  const mensaje = String(error?.message ?? '');

  // Los nombres se casan con letras Unicode ([\p{L}...]), no con \w: el
  // alumnado programa con identificadores en español, que pueden llevar tildes
  // o eñes (daño, añosDeEntrenamiento), y \w no las reconoce.

  // Variable inexistente. Chrome y Firefox dicen «x is not defined»; Safari,
  // «Can't find variable: x».
  const noDefinido =
    mensaje.match(/([\p{L}\p{N}_$]+) is not defined/u) ??
    mensaje.match(/Can't find variable:\s*([\p{L}\p{N}_$]+)/u);
  if (noDefinido) {
    // Los ejercicios marcan con ____ los huecos que el alumno debe rellenar.
    // Si quedan sin completar, JavaScript los toma por una variable inexistente:
    // damos un mensaje específico en vez del genérico de variable desconocida.
    if (/^_+$/.test(noDefinido[1])) {
      return t('errores.hueco');
    }
    return t('errores.noDefinido', { nombre: noDefinido[1] });
  }

  // «x is not a function» es común a los tres motores (Safari añade detalle
  // entre paréntesis después, que no molesta).
  const noFuncion = mensaje.match(/([\p{L}\p{N}_$]+) is not a function/u);
  if (noFuncion) {
    return t('errores.noFuncion', { nombre: noFuncion[1] });
  }

  // Propiedad de algo que no existe. Chrome: «Cannot read/set properties of
  // undefined»; Firefox: «can't access property "x", y is undefined»; Safari:
  // «undefined is not an object (evaluating 'y.x')».
  if (
    mensaje.includes('Cannot read properties') ||
    mensaje.includes('Cannot set properties') ||
    mensaje.includes("can't access property") ||
    mensaje.includes('is not an object')
  ) {
    return t('errores.propiedad');
  }

  return t('errores.generico', { mensaje });
}
