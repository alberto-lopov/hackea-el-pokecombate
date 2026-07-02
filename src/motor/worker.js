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
import {
  ejecutarEjercicio,
  ejecutarEnMundo,
  instantaneaCartas,
  instantaneaRegistro,
} from './ejecutar.js';

self.onmessage = (evento) => {
  const { jobId, id, codigo } = evento.data;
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
};
