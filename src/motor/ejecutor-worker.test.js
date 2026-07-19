import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Doble del Web Worker del navegador: registra oyentes y mensajes y permite
// emitir eventos a mano. Cada `new` queda anotado en `instancias`, que es lo que
// permite comprobar cuándo el cliente desecha un worker y crea otro.
const instancias = [];
class WorkerFalso {
  constructor() {
    this.oyentes = { message: [], error: [] };
    this.mensajes = [];
    this.terminado = false;
    instancias.push(this);
  }

  addEventListener(tipo, oyente) {
    this.oyentes[tipo].push(oyente);
  }

  removeEventListener(tipo, oyente) {
    this.oyentes[tipo] = this.oyentes[tipo].filter((o) => o !== oyente);
  }

  postMessage(datos) {
    this.mensajes.push(datos);
  }

  terminate() {
    this.terminado = true;
  }

  emitir(tipo, evento) {
    [...this.oyentes[tipo]].forEach((oyente) => oyente(evento));
  }
}

vi.stubGlobal('Worker', WorkerFalso);

function ultimaInstancia() {
  return instancias[instancias.length - 1];
}

// Emite la respuesta sana del worker al último trabajo que se le envió.
function responderSano(w) {
  const { jobId } = w.mensajes[w.mensajes.length - 1];
  w.emitir('message', {
    data: { jobId, resultado: { superado: true, motivo: 'superado' }, cartas: [], registro: [] },
  });
}

describe('ejecutarEnWorker', () => {
  let ejecutarEnWorker;

  // Cada test arranca con el módulo (y su singleton) recién importado y sin
  // instancias previas: ninguno depende del estado que dejó el anterior.
  beforeEach(async () => {
    vi.resetModules();
    instancias.length = 0;
    ({ ejecutarEnWorker } = await import('./ejecutor-worker.js'));
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('resuelve con la respuesta del worker para el trabajo en curso', async () => {
    const promesa = ejecutarEnWorker('01-variables-ataque', 'let x = 1;');
    const w = ultimaInstancia();
    responderSano(w);
    await expect(promesa).resolves.toEqual({
      resultado: { superado: true, motivo: 'superado' },
      cartas: [],
      registro: [],
    });
    expect(w.terminado).toBe(false);
  });

  it('reutiliza el mismo worker entre ejecuciones sanas', async () => {
    const primera = ejecutarEnWorker('01-variables-ataque', 'let x = 2;');
    responderSano(ultimaInstancia());
    await primera;
    const segunda = ejecutarEnWorker('01-variables-ataque', 'let x = 3;');
    responderSano(ultimaInstancia());
    await segunda;
    expect(instancias).toHaveLength(1);
  });

  it('ante un fallo del worker resuelve el error interno y desecha el worker', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const promesa = ejecutarEnWorker('01-variables-ataque', 'let x = 4;');
    const w = ultimaInstancia();
    w.emitir('error', { message: 'fallo al evaluar los módulos' });
    const respuesta = await promesa;
    expect(respuesta.resultado).toEqual({
      superado: false,
      motivo: 'error',
      error: { clave: 'errores.interno' },
    });
    expect(respuesta.cartas).toBeNull();
    // El worker que falló no puede quedarse como singleton: está muerto (el
    // evento error solo llega en ese caso, ver worker.js) y dejaría en timeout
    // todas las ejecuciones futuras.
    expect(w.terminado).toBe(true);
    const otra = ejecutarEnWorker('01-variables-ataque', 'let x = 5;');
    expect(instancias).toHaveLength(2);
    responderSano(ultimaInstancia());
    await otra;
  });

  it('sin respuesta a tiempo resuelve timeout y desecha el worker', async () => {
    vi.useFakeTimers();
    const promesa = ejecutarEnWorker('01-variables-ataque', 'while (true) {}');
    const w = ultimaInstancia();
    await vi.advanceTimersByTimeAsync(2000);
    const respuesta = await promesa;
    expect(respuesta).toEqual({
      resultado: { superado: false, motivo: 'timeout' },
      cartas: null,
      registro: null,
    });
    expect(w.terminado).toBe(true);
    const otra = ejecutarEnWorker('01-variables-ataque', 'let x = 6;');
    expect(instancias).toHaveLength(2);
    responderSano(ultimaInstancia());
    await otra;
  });

  it('ignora respuestas de trabajos anteriores ya resueltos', async () => {
    const promesa = ejecutarEnWorker('01-variables-ataque', 'let x = 7;');
    const w = ultimaInstancia();
    const { jobId } = w.mensajes[w.mensajes.length - 1];
    // Una respuesta rezagada de un trabajo anterior no debe resolver la promesa.
    w.emitir('message', {
      data: { jobId: jobId - 1, resultado: { superado: false, motivo: 'incorrecto' }, cartas: [], registro: [] },
    });
    responderSano(w);
    const respuesta = await promesa;
    expect(respuesta.resultado.motivo).toBe('superado');
  });

  it('un error emitido tras resolverse el trabajo no toca el worker', async () => {
    const promesa = ejecutarEnWorker('01-variables-ataque', 'let x = 8;');
    const w = ultimaInstancia();
    responderSano(w);
    await promesa;
    // Los oyentes del trabajo ya se retiraron: un error rezagado del worker no
    // debe desechar un worker sano ni afectar a la siguiente ejecución.
    w.emitir('error', { message: 'rezagado' });
    expect(w.terminado).toBe(false);
    const otra = ejecutarEnWorker('01-variables-ataque', 'let x = 9;');
    expect(instancias).toHaveLength(1);
    responderSano(w);
    await otra;
  });
});
