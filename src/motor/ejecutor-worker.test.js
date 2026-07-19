import { describe, expect, it, vi } from 'vitest';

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
const { ejecutarEnWorker } = await import('./ejecutor-worker.js');

function ultimaInstancia() {
  return instancias[instancias.length - 1];
}

// Los tests comparten el singleton del módulo, así que cada uno deja el worker
// en un estado conocido: los de fallo y timeout lo desechan, y el cliente crea
// uno nuevo en la siguiente llamada.
describe('ejecutarEnWorker', () => {
  it('resuelve con la respuesta del worker para el trabajo en curso', async () => {
    const promesa = ejecutarEnWorker('01-variables-ataque', 'let x = 1;');
    const w = ultimaInstancia();
    const { jobId } = w.mensajes[0];
    w.emitir('message', {
      data: { jobId, resultado: { superado: true, motivo: 'superado' }, cartas: [], registro: [] },
    });
    await expect(promesa).resolves.toEqual({
      resultado: { superado: true, motivo: 'superado' },
      cartas: [],
      registro: [],
    });
    expect(w.terminado).toBe(false);
  });

  it('reutiliza el mismo worker entre ejecuciones sanas', async () => {
    const antes = instancias.length;
    const promesa = ejecutarEnWorker('01-variables-ataque', 'let x = 2;');
    const w = ultimaInstancia();
    const { jobId } = w.mensajes[w.mensajes.length - 1];
    w.emitir('message', { data: { jobId, resultado: { superado: true, motivo: 'superado' }, cartas: [], registro: [] } });
    await promesa;
    expect(instancias.length).toBe(antes);
  });

  it('ante un fallo del worker resuelve el error interno y desecha el worker', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const promesa = ejecutarEnWorker('01-variables-ataque', 'let x = 3;');
    const w = ultimaInstancia();
    w.emitir('error', { message: 'fallo al evaluar los módulos' });
    const respuesta = await promesa;
    expect(respuesta.resultado).toEqual({
      superado: false,
      motivo: 'error',
      error: { clave: 'errores.interno' },
    });
    expect(respuesta.cartas).toBeNull();
    // El worker que falló no puede quedarse como singleton: puede haber muerto
    // al evaluar sus módulos y dejaría en timeout todas las ejecuciones futuras.
    expect(w.terminado).toBe(true);
    const antes = instancias.length;
    const otra = ejecutarEnWorker('01-variables-ataque', 'let x = 4;');
    expect(instancias.length).toBe(antes + 1);
    const w2 = ultimaInstancia();
    const { jobId } = w2.mensajes[0];
    w2.emitir('message', { data: { jobId, resultado: { superado: true, motivo: 'superado' }, cartas: [], registro: [] } });
    await otra;
    vi.restoreAllMocks();
  });

  it('sin respuesta a tiempo resuelve timeout y desecha el worker', async () => {
    const promesa = ejecutarEnWorker('01-variables-ataque', 'while (true) {}', { timeout: 5 });
    const w = ultimaInstancia();
    const respuesta = await promesa;
    expect(respuesta).toEqual({
      resultado: { superado: false, motivo: 'timeout' },
      cartas: null,
      registro: null,
    });
    expect(w.terminado).toBe(true);
    const antes = instancias.length;
    const otra = ejecutarEnWorker('01-variables-ataque', 'let x = 5;');
    expect(instancias.length).toBe(antes + 1);
    const w2 = ultimaInstancia();
    const { jobId } = w2.mensajes[0];
    w2.emitir('message', { data: { jobId, resultado: { superado: true, motivo: 'superado' }, cartas: [], registro: [] } });
    await otra;
  });

  it('ignora respuestas de trabajos anteriores ya resueltos', async () => {
    const promesa = ejecutarEnWorker('01-variables-ataque', 'let x = 6;');
    const w = ultimaInstancia();
    const { jobId } = w.mensajes[w.mensajes.length - 1];
    // Una respuesta rezagada de un trabajo anterior no debe resolver la promesa.
    w.emitir('message', { data: { jobId: jobId - 1, resultado: { superado: false, motivo: 'incorrecto' }, cartas: [], registro: [] } });
    w.emitir('message', { data: { jobId, resultado: { superado: true, motivo: 'superado' }, cartas: [], registro: [] } });
    const respuesta = await promesa;
    expect(respuesta.resultado.motivo).toBe('superado');
  });
});
