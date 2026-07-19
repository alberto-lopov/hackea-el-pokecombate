import { LitElement, html } from 'lit';
import { ejercicios, idsEjercicios, saberDeTema } from '../ejercicios/indice.js';
import { instantaneaCartas } from '../motor/ejecutar.js';
import { ejecutarEnWorker } from '../motor/ejecutor-worker.js';
import * as progreso from '../estado/progreso.js';
import * as idioma from '../estado/idioma.js';
import { t, textoEjercicio } from '../i18n/index.js';
import { formatearTexto } from './formato-texto.js';
import './editor-codigo.js';
import './carta-pokemon.js';
import './carta-entrenador.js';

// Pantalla de un ejercicio: enunciado, cartas de los Pokémon, editor de código,
// botón de ejecutar, feedback y navegación anterior/siguiente. Las cartas
// reflejan el estado del "mundo de muestra" tras ejecutar el código del alumno.
// El índice es controlado por <app-root>: la pantalla lo recibe como propiedad
// y emite `navegar` para pedir su cambio; la barra lateral hace lo propio.

// Retardo del guardado del código mientras el alumno escribe: lo justo para no
// reescribir el almacén (y avisar a los oyentes del progreso) a cada tecla.
const RETARDO_GUARDADO = 400;
export class PantallaEjercicio extends LitElement {
  static properties = {
    indice: {},
    cartas: { state: true },
    registro: { state: true },
    conEntrenador: { state: true },
    resultado: { state: true },
    animacion: { state: true },
    superados: { state: true },
    ejecutando: { state: true },
  };

  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    this.indice = 0;
    this.cartas = [];
    this.registro = [];
    this.conEntrenador = false;
    this.resultado = null;
    this.animacion = '';
    this.superados = progreso.contarSuperados(idsEjercicios);
    this.ejecutando = false;
    // Marca de generación de la vista: la incrementa todo lo que recarga el
    // ejercicio mostrado (carga, navegación, reinicio). Sirve para descartar el
    // resultado de una ejecución asíncrona si la pantalla cambió mientras el
    // worker trabajaba (ver ejecutar()). No es estado reactivo.
    this.generacion = 0;
    // Guardado diferido del código: id del ejercicio que está en el editor
    // (idCargado, que puede ir por detrás de this.indice durante un cambio) y
    // temporizador del guardado pendiente. Tampoco es estado reactivo.
    this.idCargado = null;
    this.temporizadorGuardado = null;
  }

  // El contador de superados se mantiene solo: el progreso avisa al cambiar
  // (desde aquí o desde la barra lateral) y aquí se recalcula.
  connectedCallback() {
    super.connectedCallback();
    this.bajaProgreso = progreso.suscribir(() => {
      this.superados = progreso.contarSuperados(idsEjercicios);
    });
    // Los textos (enunciado, botones, feedback) se resuelven en render():
    // repintar también al cambiar de idioma.
    this.bajaIdioma = idioma.suscribir(() => this.requestUpdate());
    // Si el alumno recarga o cierra la pestaña con un guardado pendiente, se
    // vuelca antes de que la página desaparezca (localStorage es síncrono).
    this.alOcultarPagina = () => this.guardarPendiente();
    window.addEventListener('pagehide', this.alOcultarPagina);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    // Al desmontar la pantalla (volver a la lista) el editor sigue colgando de
    // este elemento, así que aún se puede volcar el guardado pendiente.
    this.guardarPendiente();
    window.removeEventListener('pagehide', this.alOcultarPagina);
    this.bajaProgreso?.();
    this.bajaIdioma?.();
  }

  get ejercicio() {
    return ejercicios[this.indice];
  }

  get editor() {
    return this.querySelector('editor-codigo');
  }

  async firstUpdated() {
    // El editor (componente hijo) debe haber creado su EditorView antes de que
    // le pidamos poner código.
    await this.editor.updateComplete;
    this.cargarEjercicio();
    this.enfocarTitulo();
  }

  updated(propiedades) {
    // Cambio de índice estando ya montada (p. ej. al elegir nivel en la barra
    // lateral). En el primer ciclo no hay valor previo y de eso se encarga
    // firstUpdated, así que se ignora. No se mueve el foco aquí: en prev/next y
    // en los saltos de la barra lateral el botón pulsado sigue montado, así que
    // el foco no se pierde y robarlo obligaría a re-tabular para seguir. El
    // lector de pantalla se entera igualmente del cambio porque el título es
    // una región aria-live (el h1 persiste entre renders y solo cambia su texto).
    if (propiedades.has('indice') && propiedades.get('indice') !== undefined) {
      this.cargarEjercicio();
    }
  }

  // Lleva el foco al título al entrar en la pantalla de ejercicio (transición
  // desde la lista o recarga directa): ahí el botón pulsado se desmonta y, sin
  // esto, el foco caería al body. Las navegaciones dentro de la pantalla no
  // pasan por aquí.
  enfocarTitulo() {
    this.querySelector('.ejercicio-titulo')?.focus();
  }

  // Crea un mundo de muestra del ejercicio para visualizar las cartas. Se usa
  // tanto al cargar (estado inicial) como tras ejecutar (estado resultante).
  crearMundoMuestra() {
    return this.ejercicio.crearMundo(this.ejercicio.paramsMuestra ?? {});
  }

  cargarEjercicio() {
    // Antes de machacar el editor con otro ejercicio, vuelca el guardado
    // pendiente del anterior para que lo escrito no se pierda.
    this.guardarPendiente();
    this.generacion += 1;
    const ejercicio = this.ejercicio;
    this.resultado = null;
    this.animacion = '';
    this.editor.ponerCodigo(progreso.codigoGuardado(ejercicio.id) ?? ejercicio.codigoInicial);
    this.idCargado = ejercicio.id;
    const mundo = this.crearMundoMuestra();
    this.cartas = instantaneaCartas(mundo);
    // La carta del entrenador solo sale en los ejercicios con canal de
    // registro. Narra la última ejecución; al (re)cargar aún no hay ninguna.
    this.conEntrenador = Boolean(mundo.registro);
    this.registro = [];
  }

  // El alumno ha editado el código: programa su guardado con un pequeño
  // retardo. Así el código sobrevive a navegar a otro ejercicio o recargar sin
  // haber pulsado Ejecutar (antes solo se guardaba al ejecutar).
  programarGuardado() {
    // Sin ejercicio cargado aún no hay a quién atribuir el código (no debería
    // ocurrir: el alumno no puede editar antes de la primera carga).
    if (this.idCargado === null) return;
    clearTimeout(this.temporizadorGuardado);
    this.temporizadorGuardado = setTimeout(() => {
      this.temporizadorGuardado = null;
      progreso.guardarCodigo(this.idCargado, this.editor.obtenerCodigo());
    }, RETARDO_GUARDADO);
  }

  // Vuelca ya el guardado pendiente, si lo hay. Se llama en los puntos donde el
  // retardo perdería lo escrito: cambio de ejercicio, desmontaje de la pantalla
  // y ocultación de la página.
  guardarPendiente() {
    if (this.temporizadorGuardado === null) return;
    this.cancelarGuardado();
    progreso.guardarCodigo(this.idCargado, this.editor.obtenerCodigo());
  }

  cancelarGuardado() {
    clearTimeout(this.temporizadorGuardado);
    this.temporizadorGuardado = null;
  }

  // Descarta el código del alumno y devuelve el codebox a su andamiaje inicial.
  // Como cargarEjercicio usa el código guardado si existe, basta con borrarlo
  // antes para que recaiga en el codigoInicial.
  reiniciarCodigo() {
    if (!confirm(t('interfaz.ejercicio.confirmReinicioCodigo'))) return;
    // Cancela (no vuelca) el guardado pendiente: el alumno acaba de pedir
    // descartar lo escrito, y el volcado lo resucitaría tras el borrado.
    this.cancelarGuardado();
    progreso.borrarCodigo(this.ejercicio.id);
    progreso.desmarcarSuperado(this.ejercicio.id);
    this.cargarEjercicio();
  }

  // Compone el mensaje que se muestra al alumno a partir del motivo que devuelve
  // el motor (que ya no conoce la prosa): éxito y pista salen del texto del
  // ejercicio (con genéricos de reserva); el error llega como { clave, params }
  // y se traduce aquí, en el hilo principal, con el idioma activo de verdad.
  mensajeResultado(resultado, ejercicio) {
    const textos = textoEjercicio(ejercicio.id);
    if (resultado.motivo === 'superado') {
      return textos.exito ?? t('interfaz.ejercicio.exitoGenerico');
    }
    if (resultado.motivo === 'incorrecto') {
      return textos.pista ?? t('interfaz.ejercicio.pistaGenerica');
    }
    if (resultado.motivo === 'timeout') {
      return t('errores.timeout');
    }
    return t(resultado.error.clave, resultado.error.params);
  }

  // Ejecuta el código en el Web Worker (hilo aparte con timeout): así un bucle
  // infinito no congela la pestaña. Es asíncrono; mientras el worker trabaja se
  // deshabilita el botón para no encolar trabajos en un worker ocupado. El
  // worker devuelve el resultado de la validación y las cartas del mundo de
  // muestra ya ejecutado (null en timeout, porque el código nunca terminó).
  async ejecutar() {
    if (this.ejecutando) return;
    const ejercicio = this.ejercicio;
    const codigo = this.editor.obtenerCodigo();
    // Ejecutar guarda en el acto, así que el guardado diferido sobra.
    this.cancelarGuardado();
    progreso.guardarCodigo(ejercicio.id, codigo);

    this.ejecutando = true;
    const generacion = this.generacion;
    let respuesta;
    try {
      respuesta = await ejecutarEnWorker(ejercicio.id, codigo);
    } finally {
      this.ejecutando = false;
    }

    // Si el alumno navegó a otro ejercicio o reinició el código mientras el
    // worker trabajaba, la vista ya no es la que lanzó esta ejecución: descarta
    // el resultado en vez de pintar el feedback y las cartas del ejercicio
    // equivocado (el worker resuelve bien; lo que cambió es la pantalla).
    if (this.generacion !== generacion) return;

    const { resultado, cartas, registro } = respuesta;
    this.resultado = {
      superado: resultado.superado,
      mensaje: this.mensajeResultado(resultado, ejercicio),
    };
    if (cartas) this.cartas = cartas;
    // En timeout el registro llega null y se conserva el anterior, como las
    // cartas (el código nunca terminó; la escena se queda como estaba).
    if (registro) this.registro = registro;

    if (resultado.superado) {
      // Además de la marca se guarda el código ganador, que sobrevive a que el
      // alumno siga trasteando después (es lo que se exportará al profesor).
      progreso.marcarSuperado(ejercicio.id, codigo);
      this.animar('acierto');
    } else {
      this.animar('fallo');
    }
  }

  // Reinicia la animación quitando la clase y volviéndola a poner, para que se
  // dispare aunque se repita el mismo resultado.
  animar(clase) {
    this.animacion = '';
    requestAnimationFrame(() => {
      this.animacion = clase;
    });
  }

  ir(delta) {
    const nuevo = this.indice + delta;
    if (nuevo < 0 || nuevo >= ejercicios.length) return;
    this.dispatchEvent(new CustomEvent('navegar', { detail: { indice: nuevo }, bubbles: true }));
  }

  render() {
    const ejercicio = this.ejercicio;
    const textos = textoEjercicio(ejercicio.id);
    const resultado = this.resultado;
    const plural = t(this.superados === 1 ? 'interfaz.superadoSingular' : 'interfaz.superadoPlural');

    return html`
      <div class="ejercicio">
        <aside class="ejercicio-descripcion" aria-label=${t('interfaz.ejercicio.ariaDescripcion')}>
          <h1 class="ejercicio-titulo" tabindex="-1" aria-live="polite">${textos.titulo}</h1>
          <p class="saber">${textos.concepto} · ${saberDeTema(ejercicio.tema)}</p>
          <p>${formatearTexto(textos.enunciado)}</p>
        </aside>
        <main class="ejercicio-centro">
          <nav class="navegacion" aria-label=${t('interfaz.ejercicio.ariaNavegacion')}>
            <button type="button" ?disabled=${this.indice === 0} @click=${() => this.ir(-1)}>
              ${t('interfaz.ejercicio.anterior')}
            </button>
            <p class="progreso">
              ${t('interfaz.ejercicio.contador', {
                actual: this.indice + 1,
                total: ejercicios.length,
                superados: this.superados,
                plural,
              })}
            </p>
            <button
              type="button"
              ?disabled=${this.indice === ejercicios.length - 1}
              @click=${() => this.ir(1)}
            >
              ${t('interfaz.ejercicio.siguiente')}
            </button>
          </nav>

          <section class="combate">
            ${this.conEntrenador
              ? html`<carta-entrenador .eventos=${this.registro}></carta-entrenador>`
              : ''}
            <div class="cartas">
              ${this.cartas.map(
                (pokemon, posicion) => html`
                  ${posicion > 0 && pokemon.rival && !this.cartas[posicion - 1].rival
                    ? html`<span class="versus" aria-hidden="true">${t('interfaz.ejercicio.versus')}</span>`
                    : ''}
                  <carta-pokemon .pokemon=${pokemon} animacion=${this.animacion}></carta-pokemon>
                `,
              )}
            </div>
          </section>

          <section class="taller">
            <editor-codigo @codigo-cambiado=${this.programarGuardado}></editor-codigo>
            <div class="acciones-taller">
              <button
                class="boton-ejecutar"
                type="button"
                ?disabled=${this.ejecutando}
                @click=${this.ejecutar}
              >
                ${this.ejecutando
                  ? t('interfaz.ejercicio.ejecutando')
                  : t('interfaz.ejercicio.ejecutar')}
              </button>
              <button class="boton-secundario" type="button" @click=${this.reiniciarCodigo}>
                ${t('interfaz.ejercicio.reiniciarCodigo')}
              </button>
            </div>
            <p
              class="feedback ${resultado
                ? resultado.superado
                  ? 'feedback-acierto'
                  : 'feedback-fallo'
                : ''}"
              role="status"
            >
              ${resultado ? formatearTexto(resultado.mensaje) : ''}
            </p>
          </section>
        </main>
      </div>
    `;
  }
}

customElements.define('pantalla-ejercicio', PantallaEjercicio);
