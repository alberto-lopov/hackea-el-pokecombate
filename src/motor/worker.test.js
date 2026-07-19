import { afterEach, describe, expect, it, vi } from 'vitest';

// Doble del ámbito global del worker (self): captura el manejador de mensajes,
// los oyentes de error y lo publicado con postMessage. Se instala antes de
// importar worker.js, que se cuelga de él al evaluarse.
const publicados = [];
const oyentesError = [];
const selfFalso = {
  onmessage: null,
  postMessage: (datos) => publicados.push(datos),
  addEventListener: (tipo, oyente) => {
    if (tipo === 'error') oyentesError.push(oyente);
  },
};
vi.stubGlobal('self', selfFalso);
await import('./worker.js');

// Entrega un mensaje al worker como haría el hilo principal y devuelve lo
// último que el worker publicó como respuesta.
function procesar(jobId, id, codigo) {
  selfFalso.onmessage({ data: { jobId, id, codigo } });
  return publicados[publicados.length - 1];
}

describe('worker', () => {
  afterEach(() => {
    publicados.length = 0;
    vi.restoreAllMocks();
  });

  it('responde al trabajo con su jobId y datos planos', () => {
    const respuesta = procesar(1, '01-variables-ataque', 'let ataque = 55;');
    expect(respuesta.jobId).toBe(1);
    expect(respuesta.resultado).toHaveProperty('motivo');
    expect(Array.isArray(respuesta.cartas)).toBe(true);
    expect(Array.isArray(respuesta.registro)).toBe(true);
  });

  it('un throw fuera de la ejecución protegida responde como error del trabajo', () => {
    // Un id desconocido hace que ejercicio sea undefined y que el acceso a sus
    // campos lance FUERA de ejecutarEnMundo. Sin el try/catch del onmessage, el
    // throw subiría como evento `error` sin jobId y el hilo principal
    // desecharía el worker; con él, es una respuesta normal del trabajo.
    const respuesta = procesar(2, 'no-existe', 'let x = 1;');
    expect(respuesta.jobId).toBe(2);
    expect(respuesta.resultado.superado).toBe(false);
    expect(respuesta.resultado.motivo).toBe('error');
    expect(respuesta.resultado.error).toHaveProperty('clave');
    expect(respuesta.cartas).toBeNull();
    expect(respuesta.registro).toBeNull();
  });

  it('corta la propagación de los errores no capturados del ámbito del worker', () => {
    // Es el caso del throw diferido (setTimeout del alumno que lanza tras
    // responder): el worker sigue vivo, así que no debe llegar al hilo
    // principal como si el worker hubiera muerto.
    const silenciar = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(oyentesError).toHaveLength(1);
    const evento = { message: 'throw diferido', preventDefault: vi.fn() };
    oyentesError[0](evento);
    expect(evento.preventDefault).toHaveBeenCalled();
    expect(silenciar).toHaveBeenCalled();
  });
});
