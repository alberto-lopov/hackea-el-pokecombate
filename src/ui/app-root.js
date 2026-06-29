import { LitElement, html } from 'lit';
import './pantalla-lista.js';
import './pantalla-ejercicio.js';
import './barra-lateral.js';

// Shell de la aplicación y única fuente de verdad de la navegación: qué pantalla
// se ve (`lista` o `ejercicio`) y qué ejercicio está activo. Las pantallas son
// componentes controlados: reciben el índice y emiten eventos para cambiarlo.
export class AppRoot extends LitElement {
  static properties = {
    pantalla: { state: true },
    indice: { state: true },
  };

  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    this.pantalla = 'lista';
    this.indice = 0;
  }

  abrirEjercicio(indice) {
    this.indice = indice;
    this.pantalla = 'ejercicio';
  }

  irALista() {
    this.pantalla = 'lista';
  }

  render() {
    if (this.pantalla === 'lista') {
      return html`
        <pantalla-lista
          @seleccionar=${(evento) => this.abrirEjercicio(evento.detail.indice)}
        ></pantalla-lista>
      `;
    }

    return html`
      <div class="disposicion">
        <barra-lateral
          .indice=${this.indice}
          @seleccionar=${(evento) => this.abrirEjercicio(evento.detail.indice)}
          @ir-a-lista=${this.irALista}
        ></barra-lateral>
        <pantalla-ejercicio
          .indice=${this.indice}
          @navegar=${(evento) => (this.indice = evento.detail.indice)}
        ></pantalla-ejercicio>
      </div>
    `;
  }
}

customElements.define('app-root', AppRoot);
