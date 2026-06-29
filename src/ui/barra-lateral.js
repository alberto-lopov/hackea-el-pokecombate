import { LitElement, html } from 'lit';
import { ejerciciosAgrupados } from '../ejercicios/indice.js';
import * as progreso from '../estado/progreso.js';

// Barra lateral de la pantalla de ejercicio: lista todos los niveles agrupados
// por tema, resalta el actual y permite saltar a cualquiera. Emite `seleccionar`
// con el índice global y `ir-a-lista` para volver a la pantalla de inicio.
export class BarraLateral extends LitElement {
  static properties = {
    indice: {},
  };

  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    this.indice = 0;
  }

  // Lee el progreso directamente en render(), así que basta con repintar cuando
  // cambie (p. ej. al superar o reiniciar un ejercicio en otra parte de la app).
  connectedCallback() {
    super.connectedCallback();
    this.bajaProgreso = progreso.suscribir(() => this.requestUpdate());
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.bajaProgreso?.();
  }

  seleccionar(indice) {
    this.dispatchEvent(new CustomEvent('seleccionar', { detail: { indice }, bubbles: true }));
  }

  irALista() {
    this.dispatchEvent(new CustomEvent('ir-a-lista', { bubbles: true }));
  }

  render() {
    const grupos = ejerciciosAgrupados();

    return html`
      <aside class="barra-lateral">
        <button type="button" class="barra-volver" @click=${this.irALista}>
          ← Todos los ejercicios
        </button>
        ${grupos.map(
          (grupo) => html`
            <nav class="barra-tema">
              <p class="barra-tema-titulo">${grupo.tema.titulo}</p>
              <ul class="barra-lista">
                ${grupo.ejercicios.map(
                  ({ ejercicio, indice }) => html`
                    <li>
                      <button
                        type="button"
                        class="barra-nivel ${indice === this.indice ? 'activo' : ''} ${progreso.estaSuperado(
                          ejercicio.id,
                        )
                          ? 'superado'
                          : ''}"
                        aria-current=${indice === this.indice ? 'true' : 'false'}
                        @click=${() => this.seleccionar(indice)}
                      >
                        <span class="barra-marca" aria-hidden="true">
                          ${progreso.estaSuperado(ejercicio.id) ? '✔' : ''}
                        </span>
                        ${ejercicio.titulo}
                      </button>
                    </li>
                  `,
                )}
              </ul>
            </nav>
          `,
        )}
      </aside>
    `;
  }
}

customElements.define('barra-lateral', BarraLateral);
