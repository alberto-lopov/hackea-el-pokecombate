// Gestiona el indicador de progreso y el estado de los botones anterior y
// siguiente en función del ejercicio actual.
export function crearNavegacion({ elementoProgreso, botonAnterior, botonSiguiente }) {
  return {
    actualizar({ indice, total, superados }) {
      const plural = superados === 1 ? 'superado' : 'superados';
      elementoProgreso.textContent = `Ejercicio ${indice + 1} de ${total} · ${superados} ${plural}`;
      botonAnterior.disabled = indice === 0;
      botonSiguiente.disabled = indice === total - 1;
    },
  };
}
