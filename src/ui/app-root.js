import { LitElement, html } from 'lit';
import './pantalla-ejercicio.js';

// Shell de la aplicación. Por ahora solo muestra la pantalla de ejercicio; aquí
// vivirán el estado de navegación entre pantallas, la barra lateral y la lista
// de ejercicios por temas en los siguientes ítems del roadmap.
export class AppRoot extends LitElement {
  createRenderRoot() {
    return this;
  }

  render() {
    return html`<pantalla-ejercicio></pantalla-ejercicio>`;
  }
}

customElements.define('app-root', AppRoot);
