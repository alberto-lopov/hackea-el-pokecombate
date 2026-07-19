// Web Worker que ejecuta el código del alumno en un hilo aparte. Vive aquí, y no
// en el hilo principal, para que un bucle infinito (while (true) {}) no congele
// la pestaña: el hilo principal mata este worker con terminate() si tarda
// demasiado (ver ejecutor-worker.js).
//
// La ejecución entera ocurre dentro del worker porque las funciones del
// ejercicio (crearMundo, acciones, comprobar) no cruzan el límite del worker:
// postMessage usa structured clone, que no serializa funciones. Por eso el
// worker importa los módulos de ejercicio y solo intercambia datos planos:
// recibe { id, codigo } y devuelve { resultado, cartas, registro }.
import { ejercicios } from '../ejercicios/indice.js';
import { clasificarError } from './errores.js';
import {
  ejecutarEjercicio,
  ejecutarEnMundo,
  instantaneaCartas,
  instantaneaRegistro,
} from './ejecutar.js';

self.onmessage = (evento) => {
  const { jobId, id, codigo } = evento.data;

  try {
    const ejercicio = ejercicios.find((ej) => ej.id === id);

    // Valida el código contra todos los casos del ejercicio.
    const resultado = ejecutarEjercicio(ejercicio, codigo);

    // Ejecuta el código sobre un mundo de muestra recién creado para que las
    // cartas reflejen el estado resultante, aunque la validación no se supere.
    // Del mismo mundo sale el registro de combate (las acciones que el código
    // del alumno llamó de verdad), que la carta del entrenador narra.
    const mundo = ejercicio.crearMundo(ejercicio.paramsMuestra ?? {});
    ejecutarEnMundo(mundo, codigo);
    const cartas = instantaneaCartas(mundo);
    const registro = instantaneaRegistro(mundo);

    self.postMessage({ jobId, resultado, cartas, registro });
  } catch (error) {
    // ejecutarEnMundo solo protege la llamada al código del alumno; comprobar,
    // crearMundo y las instantáneas corren fuera de esa protección y también
    // pueden lanzar por culpa del código del alumno (p. ej. un getter que lanza
    // en su clase de POO, o un mundo mutado que rompe un comprobar). Sin este
    // catch, el throw subiría como evento `error` al Worker del hilo principal,
    // que lo trata como worker muerto (lo desecha y recrea: arranque en frío en
    // cada intento). Se responde como un error más del trabajo en curso, con su
    // jobId, y el worker sigue vivo.
    self.postMessage({
      jobId,
      resultado: { superado: false, motivo: 'error', error: clasificarError(error) },
      cartas: null,
      registro: null,
    });
  }
};

// Un throw diferido del código del alumno (p. ej. un setTimeout(() => ...) que
// lanza después de responder) es un error no capturado en el ámbito del worker:
// sin este oyente subiría como evento `error` al hilo principal, que no puede
// saber de qué trabajo viene (los eventos error no llevan jobId), lo atribuiría
// al trabajo en vuelo y desecharía un worker sano. El worker sobrevive a esos
// errores, así que se anotan en consola y se corta la propagación. La muerte de
// verdad (fallar al evaluar los módulos) ocurre antes de registrar este oyente
// y sigue llegando al hilo principal, que ahí sí desecha el worker.
self.addEventListener('error', (evento) => {
  console.error('Error asíncrono en el worker (ignorado):', evento.message);
  evento.preventDefault();
});
