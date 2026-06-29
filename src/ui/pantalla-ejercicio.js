import { LitElement, html } from 'lit';
import { ejercicios } from '../ejercicios/indice.js';
import { ejecutarEjercicio } from '../motor/ejecutar.js';
import { obtenerSprite } from '../motor/sprites.js';
import * as progreso from '../estado/progreso.js';
import './editor-codigo.js';

// Pantalla de un ejercicio: enunciado, sprite del Pokémon, editor de código,
// botón de ejecutar, feedback y navegación anterior/siguiente. De momento es la
// única pantalla; más adelante convivirá con la lista de ejercicios y la barra
// lateral bajo <app-root>.
export class PantallaEjercicio extends LitElement {
  static properties = {
    indice: { state: true },
    urlSprite: { state: true },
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
    this.urlSprite = null;
    this.resultado = null;
    this.animacion = '';
    this.superados = progreso.contarSuperados();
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
  }

  async cargarEjercicio() {
    const ejercicio = this.ejercicio;
    this.resultado = null;
    this.animacion = '';
    this.editor.ponerCodigo(progreso.codigoGuardado(ejercicio.id) ?? ejercicio.codigoInicial);

    // Mientras llega el sprite de PokéAPI, ocultamos el hueco de la imagen.
    this.urlSprite = null;
    this.urlSprite = await obtenerSprite(ejercicio.pokemon);
  }

  ejecutar() {
    const ejercicio = this.ejercicio;
    const codigo = this.editor.obtenerCodigo();
    progreso.guardarCodigo(ejercicio.id, codigo);

    const resultado = ejecutarEjercicio(ejercicio, codigo);
    this.resultado = resultado;
    if (resultado.superado) {
      progreso.marcarSuperado(ejercicio.id);
      this.superados = progreso.contarSuperados();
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
    this.indice = nuevo;
    this.cargarEjercicio();
  }

  render() {
    const ejercicio = this.ejercicio;
    const resultado = this.resultado;
    const plural = this.superados === 1 ? 'superado' : 'superados';

    return html`
      <main class="aplicacion">
        <header class="cabecera">
          <h1>Hackea el combate</h1>
          <p class="progreso">
            Ejercicio ${this.indice + 1} de ${ejercicios.length} · ${this.superados} ${plural}
          </p>
        </header>

        <section class="enunciado">
          <h2>${ejercicio.titulo}</h2>
          <p class="saber">${ejercicio.concepto} · ${ejercicio.saber}</p>
          <p>${ejercicio.enunciado}</p>
        </section>

        <section class="combate">
          <div class="escena">
            <img
              class="sprite ${this.animacion}"
              src=${this.urlSprite ?? ''}
              alt="Pokémon protagonista del ejercicio"
              style=${this.urlSprite ? '' : 'visibility:hidden'}
            />
          </div>
        </section>

        <section class="taller">
          <editor-codigo></editor-codigo>
          <button class="boton-ejecutar" type="button" @click=${this.ejecutar}>Ejecutar</button>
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

        <nav class="navegacion">
          <button type="button" ?disabled=${this.indice === 0} @click=${() => this.ir(-1)}>
            ← Anterior
          </button>
          <button
            type="button"
            ?disabled=${this.indice === ejercicios.length - 1}
            @click=${() => this.ir(1)}
          >
            Siguiente →
          </button>
        </nav>
      </main>
    `;
  }
}

customElements.define('pantalla-ejercicio', PantallaEjercicio);
