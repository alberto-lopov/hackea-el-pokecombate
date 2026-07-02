import { LitElement, html } from 'lit';
import { SPRITE_ENTRENADOR } from '../motor/sprites.js';
import * as idioma from '../estado/idioma.js';
import { t } from '../i18n/index.js';

// Carta del entrenador: el alumno como personaje de la escena, a la izquierda
// de su Pokémon, con su sprite (Red) y, debajo, el registro de combate que
// narra la última ejecución. Cada entrada es un evento { clave, params } que
// una acción del mundo empujó al ejecutarse el código del alumno (usar una
// poción, golpear…); el texto se resuelve aquí con t() (los ejercicios no
// llevan prosa). Es el lado "narrativa" del principio código ↔ escena (ver
// CLAUDE.md): texto libre y traducible que no nombra identificadores del
// código, pero que solo cuenta acciones que el código ejecutó de verdad. La
// lista va numerada a propósito: en un bucle, cada golpe es una entrada y el
// "1, 2, 3…" hace visibles las iteraciones.
// La monta pantalla-ejercicio solo en los ejercicios con canal de registro;
// antes de la primera ejecución muestra un aviso en lugar del log.
// A11y: es texto estático tras la ejecución; no roba el foco ni es región
// aria-live (el resultado ya lo anuncia el feedback con role="status"). El
// sprite es decorativo (alt vacío): el título "Entrenador" ya nombra la carta.
export class CartaEntrenador extends LitElement {
  static properties = {
    eventos: { attribute: false },
    spriteRoto: { state: true },
  };

  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    this.eventos = [];
    this.spriteRoto = false;
  }

  // Los textos se resuelven en render(): repintar al cambiar el idioma.
  connectedCallback() {
    super.connectedCallback();
    this.bajaIdioma = idioma.suscribir(() => this.requestUpdate());
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.bajaIdioma?.();
  }

  render() {
    return html`
      <article class="carta carta-entrenador">
        <header class="carta-cabecera">
          <span class="carta-nombre">${t('interfaz.entrenador.titulo')}</span>
        </header>
        <div class="carta-imagen">
          ${this.spriteRoto
            ? html`<div class="carta-imagen-vacia"></div>`
            : html`<img
                src=${SPRITE_ENTRENADOR}
                alt=""
                @error=${() => {
                  this.spriteRoto = true;
                }}
              />`}
        </div>
        ${this.eventos?.length
          ? html`<ol class="entrenador-registro">
              ${this.eventos.map((evento) => html`<li>${t(evento.clave, evento.params)}</li>`)}
            </ol>`
          : html`<p class="entrenador-vacio">${t('interfaz.entrenador.vacio')}</p>`}
      </article>
    `;
  }
}

customElements.define('carta-entrenador', CartaEntrenador);
