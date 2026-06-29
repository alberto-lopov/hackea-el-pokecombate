import { LitElement, html } from 'lit';
import { ejercicios, ejerciciosAgrupados } from '../ejercicios/indice.js';
import * as progreso from '../estado/progreso.js';

// Pantalla de inicio: los ejercicios agrupados por tema (saberes del currículo),
// con los superados marcados. Al pulsar uno emite `seleccionar` con su índice
// global para que <app-root> abra la pantalla de ejercicio correspondiente.
export class PantallaLista extends LitElement {
  static properties = {
    superados: { state: true },
  };

  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    this.superados = progreso.contarSuperados();
  }

  // Lee el progreso en render() (la marca de superado) y muestra el contador:
  // al cambiar el progreso, recalcula el contador, lo que además repinta.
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

  // Al entrar en la lista (también al volver desde un ejercicio) el foco va al
  // título, para que el teclado y los lectores de pantalla no queden sobre un
  // botón que se acaba de desmontar.
  firstUpdated() {
    this.querySelector('.cabecera h1')?.focus();
  }

  seleccionar(indice) {
    this.dispatchEvent(new CustomEvent('seleccionar', { detail: { indice }, bubbles: true }));
  }

  reiniciar() {
    const aviso =
      '¿Seguro que quieres reiniciar tu progreso? Se borrarán los ejercicios superados y el código que hayas guardado.';
    if (!confirm(aviso)) return;
    progreso.reiniciar();
  }

  render() {
    const grupos = ejerciciosAgrupados();
    const plural = this.superados === 1 ? 'superado' : 'superados';

    return html`
      <main class="aplicacion">
        <header class="cabecera">
          <h1 tabindex="-1">Hackea el combate</h1>
          <p class="progreso">${this.superados} de ${ejercicios.length} ${plural}</p>
        </header>

        ${grupos.map(
          (grupo) => html`
            <section class="tema">
              <h2 class="tema-titulo">${grupo.tema.titulo}</h2>
              <p class="saber">${grupo.tema.saber}</p>
              <ul class="lista-ejercicios">
                ${grupo.ejercicios.map(
                  ({ ejercicio, indice }) => html`
                    <li>
                      <button
                        type="button"
                        class="tarjeta-ejercicio ${progreso.estaSuperado(ejercicio.id)
                          ? 'superado'
                          : ''}"
                        @click=${() => this.seleccionar(indice)}
                      >
                        <span class="tarjeta-marca" aria-hidden="true">
                          ${progreso.estaSuperado(ejercicio.id) ? '✔' : ''}
                        </span>
                        <span class="tarjeta-texto">
                          <span class="tarjeta-titulo">${ejercicio.titulo}</span>
                          <span class="tarjeta-concepto">${ejercicio.concepto}</span>
                        </span>
                        ${progreso.estaSuperado(ejercicio.id)
                          ? html`<span class="sr-only"> (superado)</span>`
                          : ''}
                      </button>
                    </li>
                  `,
                )}
              </ul>
            </section>
          `,
        )}

        <footer class="pie-lista">
          <button type="button" class="boton-reiniciar" @click=${this.reiniciar}>
            <span aria-hidden="true">⚠️</span> Reiniciar mi progreso
          </button>
        </footer>
      </main>
    `;
  }
}

customElements.define('pantalla-lista', PantallaLista);
