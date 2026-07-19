import { LitElement, html } from 'lit';
import * as idioma from '../estado/idioma.js';
import { t } from '../i18n/index.js';

// Selector del idioma de la interfaz (vive en la barra superior global, ver
// app-root). Endónimos fijos fuera del catálogo a propósito: cada idioma se
// nombra a sí mismo, para que quien busca el suyo lo reconozca aunque la UI
// esté en un idioma que no entiende.
const NOMBRES = { es: 'Español', en: 'English' };

export class SelectorIdioma extends LitElement {
  createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    // Se suscribe para reflejar el valor activo (y traducir su propia
    // etiqueta accesible) cuando el idioma cambie desde cualquier sitio.
    this.bajaIdioma = idioma.suscribir(() => this.requestUpdate());
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.bajaIdioma?.();
  }

  render() {
    return html`
      <label class="selector-idioma">
        <span aria-hidden="true">🌐</span>
        <span class="sr-only">${t('interfaz.idioma.selector')}</span>
        <select @change=${(evento) => idioma.cambiarIdioma(evento.target.value)}>
          ${idioma.IDIOMAS.map(
            (codigo) => html`
              <option value=${codigo} ?selected=${codigo === idioma.idiomaActual()}>
                ${NOMBRES[codigo] ?? codigo}
              </option>
            `,
          )}
        </select>
      </label>
    `;
  }
}

customElements.define('selector-idioma', SelectorIdioma);
