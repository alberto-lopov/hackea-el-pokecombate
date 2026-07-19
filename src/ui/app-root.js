import { LitElement, html } from 'lit';
import { ejercicios } from '../ejercicios/indice.js';
import * as progreso from '../estado/progreso.js';
import * as idioma from '../estado/idioma.js';
import { t } from '../i18n/index.js';
import './pantalla-lista.js';
import './pantalla-ejercicio.js';
import './pantalla-correccion.js';
import './barra-lateral.js';
import './selector-idioma.js';

// Shell de la aplicación y única fuente de verdad de la navegación: qué pantalla
// se ve (`lista`, `ejercicio` o `correccion`) y qué ejercicio está activo. Las
// pantallas son componentes controlados: reciben el índice y emiten eventos
// para cambiarlo. Encima de todas monta la barra superior global (un landmark
// banner propio, fuera del <main> de cada pantalla) con el selector de idioma.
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

  connectedCallback() {
    super.connectedCallback();
    this.bajaIdioma = idioma.suscribir(() => this.aplicarIdiomaDocumento());
    this.aplicarIdiomaDocumento();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.bajaIdioma?.();
  }

  // El <html lang> y el <title> viven fuera del árbol de componentes y nadie
  // más los repinta: el shell los mantiene alineados con el idioma activo (el
  // lang correcto orienta al lector de pantalla; el título de la pestaña sale
  // del catálogo).
  aplicarIdiomaDocumento() {
    document.documentElement.lang = idioma.idiomaActual();
    document.title = t('interfaz.tituloApp');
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

  renderPantalla() {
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

  render() {
    return html`
      <header class="barra-superior">
        <selector-idioma></selector-idioma>
      </header>
      ${this.renderPantalla()}
    `;
  }
}

customElements.define('app-root', AppRoot);
