import { LitElement, html } from 'lit';
import { ejercicios } from '../ejercicios/indice.js';
import * as progreso from '../estado/progreso.js';
import './pantalla-lista.js';
import './pantalla-ejercicio.js';
import './pantalla-correccion.js';
import './barra-lateral.js';

// Shell de la aplicación y única fuente de verdad de la navegación: qué pantalla
// se ve (`lista`, `ejercicio` o `correccion`) y qué ejercicio está activo. Las
// pantallas son componentes controlados: reciben el índice y emiten eventos
// para cambiarlo.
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
    // Reabre el último ejercicio en el que estaba el alumno si recarga la
    // página. Si su id ya no existe (p. ej. se quitó un ejercicio), arranca
    // en la lista.
    const indiceGuardado = ejercicios.findIndex((e) => e.id === progreso.ultimoEjercicio());
    this.pantalla = indiceGuardado >= 0 ? 'ejercicio' : 'lista';
    this.indice = indiceGuardado >= 0 ? indiceGuardado : 0;
  }

  abrirEjercicio(indice) {
    this.indice = indice;
    this.pantalla = 'ejercicio';
    progreso.recordarUltimo(ejercicios[indice].id);
  }

  irALista() {
    this.pantalla = 'lista';
    progreso.olvidarUltimo();
  }

  abrirCorreccion() {
    this.pantalla = 'correccion';
  }

  render() {
    if (this.pantalla === 'lista') {
      return html`
        <pantalla-lista
          @seleccionar=${(evento) => this.abrirEjercicio(evento.detail.indice)}
          @ir-a-correccion=${this.abrirCorreccion}
        ></pantalla-lista>
      `;
    }

    if (this.pantalla === 'correccion') {
      return html`
        <pantalla-correccion @ir-a-lista=${this.irALista}></pantalla-correccion>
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
          @navegar=${(evento) => this.abrirEjercicio(evento.detail.indice)}
        ></pantalla-ejercicio>
      </div>
    `;
  }
}

customElements.define('app-root', AppRoot);
