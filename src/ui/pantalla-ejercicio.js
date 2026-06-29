import { LitElement, html } from 'lit';
import { ejercicios } from '../ejercicios/indice.js';
import { ejecutarEjercicio, ejecutarEnMundo } from '../motor/ejecutar.js';
import { esPokemon } from '../dominio/pokemon.js';
import * as progreso from '../estado/progreso.js';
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

  // Saca una instantánea de los Pokémon del mundo para alimentar las cartas.
  // Son copias planas: reasignar el array dispara el repintado reactivo. Los
  // aliados se pintan antes que los rivales (y el separador VS entre medias),
  // de forma explícita, para que el orden no dependa de cómo crearMundo haya
  // insertado las variables.
  instantaneaCartas(mundo) {
    return Object.values(mundo.variables)
      .filter(esPokemon)
      .map((pokemon) => ({ ...pokemon }))
      .sort((a, b) => Number(a.rival) - Number(b.rival));
  }

  cargarEjercicio() {
    const ejercicio = this.ejercicio;
    this.resultado = null;
    this.animacion = '';
    this.editor.ponerCodigo(progreso.codigoGuardado(ejercicio.id) ?? ejercicio.codigoInicial);
    this.cartas = this.instantaneaCartas(this.crearMundoMuestra());
  }

  // Descarta el código del alumno y devuelve el codebox a su andamiaje inicial.
  // Como cargarEjercicio usa el código guardado si existe, basta con borrarlo
  // antes para que recaiga en el codigoInicial.
  reiniciarCodigo() {
    const aviso =
      '¿Volver al código inicial? Se borrará lo que hayas escrito y este ejercicio dejará de contar como superado.';
    if (!confirm(aviso)) return;
    progreso.borrarCodigo(this.ejercicio.id);
    progreso.desmarcarSuperado(this.ejercicio.id);
    this.cargarEjercicio();
  }

  ejecutar() {
    const ejercicio = this.ejercicio;
    const codigo = this.editor.obtenerCodigo();
    progreso.guardarCodigo(ejercicio.id, codigo);

    const resultado = ejecutarEjercicio(ejercicio, codigo);
    this.resultado = resultado;

    // Ejecuta el código sobre un mundo de muestra recién creado para que las
    // cartas reflejen el resultado, aunque la validación no se haya superado.
    const mundo = this.crearMundoMuestra();
    ejecutarEnMundo(mundo, codigo);
    this.cartas = this.instantaneaCartas(mundo);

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
    const resultado = this.resultado;
    const plural = this.superados === 1 ? 'superado' : 'superados';

    return html`
      <div class="ejercicio">
        <aside class="ejercicio-descripcion" aria-label="Descripción del ejercicio">
          <h1 class="ejercicio-titulo" tabindex="-1">${ejercicio.titulo}</h1>
          <p class="saber">${ejercicio.concepto} · ${ejercicio.saber}</p>
          <p>${ejercicio.enunciado}</p>
        </aside>
        <main class="ejercicio-centro">
          <nav class="navegacion" aria-label="Navegación entre ejercicios">
            <button type="button" ?disabled=${this.indice === 0} @click=${() => this.ir(-1)}>
              ← Anterior
            </button>
            <p class="progreso">
              Ejercicio ${this.indice + 1} de ${ejercicios.length} · ${this.superados} ${plural}
            </p>
            <button
              type="button"
              ?disabled=${this.indice === ejercicios.length - 1}
              @click=${() => this.ir(1)}
            >
              Siguiente →
            </button>
          </nav>

          <section class="combate">
            ${this.cartas.map(
              (pokemon, posicion) => html`
                ${posicion > 0 ? html`<span class="versus" aria-hidden="true">VS</span>` : ''}
                <carta-pokemon .pokemon=${pokemon} animacion=${this.animacion}></carta-pokemon>
              `,
            )}
          </section>

          <section class="taller">
            <editor-codigo></editor-codigo>
            <div class="acciones-taller">
              <button class="boton-ejecutar" type="button" @click=${this.ejecutar}>Ejecutar</button>
              <button class="boton-secundario" type="button" @click=${this.reiniciarCodigo}>
                ↺ Reiniciar código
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
              ${resultado ? resultado.mensaje : ''}
            </p>
          </section>
        </main>
      </div>
    `;
  }
}

customElements.define('pantalla-ejercicio', PantallaEjercicio);
