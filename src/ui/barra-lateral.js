import { LitElement, html } from 'lit';
import { ejercicios, ejerciciosAgrupados } from '../ejercicios/indice.js';
import * as progreso from '../estado/progreso.js';
import * as idioma from '../estado/idioma.js';
import { t, textoEjercicio } from '../i18n/index.js';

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
    // Los textos se resuelven en render(): repintar también al cambiar de idioma.
    this.bajaIdioma = idioma.suscribir(() => this.requestUpdate());
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.bajaProgreso?.();
    this.bajaIdioma?.();
  }

  seleccionar(indice) {
    this.dispatchEvent(new CustomEvent('seleccionar', { detail: { indice }, bubbles: true }));
  }

  // Los temas son <details> plegados por defecto; solo el del ejercicio activo
  // se abre, y se reabre al navegar a un ejercicio de otro tema. El atributo
  // `open` no va bindeado en la plantilla a propósito: así los pliegues y
  // despliegues manuales del alumno sobreviven a los repintados (progreso,
  // idioma) y aquí solo se abre el tema activo, sin tocar los demás.
  abrirTemaActivo() {
    const tema = ejercicios[this.indice]?.tema;
    const detalles = this.querySelector(`details[data-tema="${tema}"]`);
    if (detalles) detalles.open = true;
  }

  updated(cambios) {
    if (cambios.has('indice')) this.abrirTemaActivo();
  }

  irALista() {
    this.dispatchEvent(new CustomEvent('ir-a-lista', { bubbles: true }));
  }

  render() {
    const grupos = ejerciciosAgrupados();

    return html`
      <nav class="barra-lateral" aria-label=${t('interfaz.barra.aria')}>
        <button type="button" class="barra-volver" @click=${this.irALista}>
          ${t('interfaz.barra.volver')}
        </button>
        ${grupos.map(
          (grupo) => html`
            <details class="barra-tema" data-tema=${grupo.tema.tema}>
              <summary class="barra-tema-titulo">
                <span class="chevron" aria-hidden="true">▸</span>${grupo.tema.titulo}
              </summary>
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
                        aria-current=${indice === this.indice ? 'page' : 'false'}
                        @click=${() => this.seleccionar(indice)}
                      >
                        <span class="barra-marca" aria-hidden="true">
                          ${progreso.estaSuperado(ejercicio.id) ? '✔' : ''}
                        </span>
                        ${textoEjercicio(ejercicio.id).titulo}
                        ${progreso.estaSuperado(ejercicio.id)
                          ? html`<span class="sr-only">${t('interfaz.superadoSr')}</span>`
                          : ''}
                      </button>
                    </li>
                  `,
                )}
              </ul>
            </details>
          `,
        )}
      </nav>
    `;
  }
}

customElements.define('barra-lateral', BarraLateral);
