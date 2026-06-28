// Pinta el sprite del Pokémon protagonista y dispara las animaciones de
// acierto y fallo añadiendo clases CSS temporales.
export function crearCombate(elementoSprite) {
  function animar(clase) {
    elementoSprite.classList.remove('acierto', 'fallo');
    // Forzar un reflujo para reiniciar la animación si se repite el resultado.
    void elementoSprite.offsetWidth;
    elementoSprite.classList.add(clase);
  }

  return {
    mostrarSprite(url) {
      if (url) {
        elementoSprite.src = url;
        elementoSprite.style.visibility = 'visible';
      } else {
        elementoSprite.removeAttribute('src');
        elementoSprite.style.visibility = 'hidden';
      }
      elementoSprite.classList.remove('acierto', 'fallo');
    },
    animarAcierto() {
      animar('acierto');
    },
    animarFallo() {
      animar('fallo');
    },
  };
}
