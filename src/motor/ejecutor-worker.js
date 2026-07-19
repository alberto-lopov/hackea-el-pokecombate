// Cliente del Web Worker (lado del hilo principal): lanza el código del alumno
// al worker (ver worker.js) y le pone un límite de tiempo. Si el worker no
// responde a tiempo (p. ej. un bucle infinito que nunca devuelve el control), lo
// mata con terminate() (única forma de abortar un bucle: el worker no puede
// auto-responder mientras gira) y reporta un resultado de timeout. La vista
// (pantalla-ejercicio.js) consume esto de forma asíncrona.
//
// Correctitud frente a concurrencia: este cliente asume un único trabajo en
// vuelo a la vez (single-flight), garantizado por quien llama (la vista
// deshabilita el botón con `ejecutando`). El worker es compartido, así que dos
// ejecuciones simultáneas se pisarían (el timeout de una mataría a la otra). Si
// algún día hace falta concurrencia, habría que encolar o rechazar aquí.

// Tope de ejecución. Holgado para cualquier ejercicio legítimo (operaciones
// triviales) y corto para que un bucle infinito se note enseguida.
const TIMEOUT_POR_DEFECTO = 2000;

// Worker único y perezoso. Se recrea tras un timeout (terminate() lo deja
// inservible). Un id incremental de trabajo permite descartar respuestas de
// ejecuciones anteriores ya superadas.
let worker = null;
let siguienteJob = 0;

function obtenerWorker() {
  if (!worker) {
    worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
  }
  return worker;
}

// Desecha un worker inservible (muerto o bloqueado) y anula el singleton: la
// próxima ejecución crea uno nuevo con obtenerWorker(). Único punto de desecho,
// para que las rutas de fallo y de timeout no puedan divergir.
function desecharWorker(w) {
  w.terminate();
  if (worker === w) worker = null;
}

// Ejecuta el código del ejercicio `id` en el worker y resuelve con
// { resultado, cartas, registro }. En timeout, `resultado.motivo` es 'timeout'
// y `cartas`/`registro` son null (el código nunca terminó, así que la escena se
// deja como estaba).
export function ejecutarEnWorker(id, codigo, { timeout = TIMEOUT_POR_DEFECTO } = {}) {
  const w = obtenerWorker();
  const jobId = ++siguienteJob;

  return new Promise((resolver) => {
    function limpiar() {
      clearTimeout(temporizador);
      w.removeEventListener('message', alRecibir);
      w.removeEventListener('error', alFallar);
    }

    function alRecibir(evento) {
      // Ignora respuestas de trabajos anteriores (no debería haberlas, pero más
      // vale descartar las obsoletas que pintar un resultado que no se pidió).
      if (evento.data.jobId !== jobId) return;
      limpiar();
      resolver({
        resultado: evento.data.resultado,
        cartas: evento.data.cartas,
        registro: evento.data.registro,
      });
    }

    function alFallar(evento) {
      // El worker responde sus errores internos como resultado del trabajo y
      // corta los throws diferidos del alumno (ver worker.js), así que este
      // evento solo llega cuando el worker ha muerto de verdad (p. ej. falló al
      // evaluar sus módulos) y no responderá ya nunca: se desecha para que no
      // encadene timeouts como singleton muerto. Se registra el detalle crudo
      // en consola (para depurar) pero al alumno se le da la clave del error
      // genérico (la vista la traduce con t(), como cualquier otro error),
      // nunca la jerga en inglés.
      limpiar();
      console.error('Fallo inesperado del worker:', evento.message);
      desecharWorker(w);
      resolver({
        resultado: { superado: false, motivo: 'error', error: { clave: 'errores.interno' } },
        cartas: null,
        registro: null,
      });
    }

    const temporizador = setTimeout(() => {
      desecharWorker(w);
      limpiar();
      resolver({ resultado: { superado: false, motivo: 'timeout' }, cartas: null, registro: null });
    }, timeout);

    w.addEventListener('message', alRecibir);
    w.addEventListener('error', alFallar);
    w.postMessage({ jobId, id, codigo });
  });
}
