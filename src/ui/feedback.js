// Muestra el mensaje de resultado bajo el editor, con estilo según el acierto.
export function crearFeedback(elemento) {
  return {
    mostrar({ superado, mensaje }) {
      elemento.textContent = mensaje;
      elemento.classList.remove('feedback-acierto', 'feedback-fallo');
      elemento.classList.add(superado ? 'feedback-acierto' : 'feedback-fallo');
    },
    limpiar() {
      elemento.textContent = '';
      elemento.classList.remove('feedback-acierto', 'feedback-fallo');
    },
  };
}
