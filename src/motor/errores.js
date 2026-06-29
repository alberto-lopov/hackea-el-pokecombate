// Traduce los errores de JavaScript a mensajes en clave Pokémon, para que el
// alumno novel no se enfrente a la jerga cruda del lenguaje. Es una capa fina:
// reconoce los errores más habituales y deja el resto con un mensaje genérico.
export function traducirError(error) {
  if (error instanceof SyntaxError) {
    return 'Tu orden no está bien escrita y el Pokémon no la entiende. Revisa los paréntesis, las comillas y los signos.';
  }

  const mensaje = String(error?.message ?? '');
  let coincidencia;

  if ((coincidencia = mensaje.match(/(\w+) is not defined/))) {
    // Los ejercicios marcan con ____ los huecos que el alumno debe rellenar.
    // Si quedan sin completar, JavaScript los toma por una variable inexistente:
    // damos un mensaje específico en vez del genérico de variable desconocida.
    if (/^_+$/.test(coincidencia[1])) {
      return 'Te has dejado un hueco ____ sin rellenar. Sustitúyelo por lo que falta.';
    }
    return `En este combate no existe nada llamado «${coincidencia[1]}». ¿Lo has escrito bien?`;
  }
  if ((coincidencia = mensaje.match(/(\w+) is not a function/))) {
    return `«${coincidencia[1]}» no es una acción que puedas usar en este combate.`;
  }
  if (mensaje.includes('Cannot read properties') || mensaje.includes('Cannot set properties')) {
    return 'Has intentado tocar algo que no existe en el Pokémon. Revisa el nombre de la propiedad.';
  }

  return `Algo ha fallado en el combate: ${mensaje}`;
}
