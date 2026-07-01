import { LitElement, html } from 'lit';
import { ejercicios, saberDeTema } from '../ejercicios/indice.js';
import { instantaneaCartas } from '../motor/ejecutar.js';
import { ejecutarEnWorker } from '../motor/ejecutor-worker.js';
import * as progreso from '../estado/progreso.js';
import { t, textoEjercicio } from '../i18n/index.js';
import { formatearTexto } from './formato-texto.js';
import './editor-codigo.js';
import './carta-pokemon.js';

// Pantalla de un ejercicio: enunciado, cartas de los Pokémon, editor de código,
// botón de ejecutar, feedback y navegación anterior/siguiente. Las cartas
// reflejan el estado del "mundo de muestra" tras ejecutar el código del alumno.
// El índice es controlado por <app-root>: la pantalla lo recibe como propiedad
// y emite `navegar` para pedir su cambio; la barra lateral hace lo propio.
export class PantallaEjercicio extends LitElement {
  static properties = {
    indice: {},
    cartas: { state: true },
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
    this.resultado = null;
    this.animacion = '';
    this.superados = progreso.contarSuperados();
    this.ejecutando = false;
    // Marca de generación de la vista: la incrementa todo lo que recarga el
    // ejercicio mostrado (carga, navegación, reinicio). Sirve para descartar el
    // resultado de una ejecución asíncrona si la pantalla cambió mientras el
    // worker trabajaba (ver ejecutar()). No es estado reactivo.
    this.generacion = 0;
  }

  // El contador de superados se mantiene solo: el progreso avisa al cambiar
  // (desde aquí o desde la barra lateral) y aquí se recalcula.
  connectedCallback() {
    super.connectedCallback();
    this.bajaProgreso = progreso.suscribir(() => {
      this.superados = progreso.contarSuperados();
    });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.bajaProgreso?.();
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
    // el foco no se pierde y robarlo obligaría a re-tabular para seguir.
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
    this.generacion += 1;
    const ejercicio = this.ejercicio;
    this.resultado = null;
    this.animacion = '';
    this.editor.ponerCodigo(progreso.codigoGuardado(ejercicio.id) ?? ejercicio.codigoInicial);
    this.cartas = instantaneaCartas(this.crearMundoMuestra());
  }

  // Descarta el código del alumno y devuelve el codebox a su andamiaje inicial.
  // Como cargarEjercicio usa el código guardado si existe, basta con borrarlo
  // antes para que recaiga en el codigoInicial.
  reiniciarCodigo() {
    if (!confirm(t('interfaz.ejercicio.confirmReinicioCodigo'))) return;
    progreso.borrarCodigo(this.ejercicio.id);
    progreso.desmarcarSuperado(this.ejercicio.id);
    this.cargarEjercicio();
  }

  // Compone el mensaje que se muestra al alumno a partir del motivo que devuelve
  // el motor (que ya no conoce la prosa): éxito y pista salen del texto del
  // ejercicio (con genéricos de reserva); el error ya viene traducido.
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
    return resultado.mensaje;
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

    const { resultado, cartas } = respuesta;
    this.resultado = {
      superado: resultado.superado,
      mensaje: this.mensajeResultado(resultado, ejercicio),
    };
    if (cartas) this.cartas = cartas;

    if (resultado.superado) {
      progreso.marcarSuperado(ejercicio.id);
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
          <h1 class="ejercicio-titulo" tabindex="-1">${textos.titulo}</h1>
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
            ${this.cartas.map(
              (pokemon, posicion) => html`
                ${posicion > 0
                  ? html`<span class="versus" aria-hidden="true">${t('interfaz.ejercicio.versus')}</span>`
                  : ''}
                <carta-pokemon .pokemon=${pokemon} animacion=${this.animacion}></carta-pokemon>
              `,
            )}
          </section>

          <section class="taller">
            <editor-codigo></editor-codigo>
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
