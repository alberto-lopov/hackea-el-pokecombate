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
  let coincidencia;

  if ((coincidencia = mensaje.match(/(\w+) is not defined/))) {
    // Los ejercicios marcan con ____ los huecos que el alumno debe rellenar.
    // Si quedan sin completar, JavaScript los toma por una variable inexistente:
    // damos un mensaje específico en vez del genérico de variable desconocida.
    if (/^_+$/.test(coincidencia[1])) {
      return t('errores.hueco');
    }
    return t('errores.noDefinido', { nombre: coincidencia[1] });
  }
  if ((coincidencia = mensaje.match(/(\w+) is not a function/))) {
    return t('errores.noFuncion', { nombre: coincidencia[1] });
  }
  if (mensaje.includes('Cannot read properties') || mensaje.includes('Cannot set properties')) {
    return t('errores.propiedad');
  }

  return t('errores.generico', { mensaje });
}
