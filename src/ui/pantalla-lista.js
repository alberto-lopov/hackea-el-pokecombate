import { LitElement, html } from 'lit';
import { ejercicios, ejerciciosAgrupados, idsEjercicios } from '../ejercicios/indice.js';
import * as progreso from '../estado/progreso.js';
import * as idioma from '../estado/idioma.js';
import { t, textoEjercicio } from '../i18n/index.js';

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
    this.superados = progreso.contarSuperados(idsEjercicios);
  }

  // Lee el progreso en render() (la marca de superado) y muestra el contador:
  // al cambiar el progreso, recalcula el contador, lo que además repinta.
  connectedCallback() {
    super.connectedCallback();
    this.bajaProgreso = progreso.suscribir(() => {
      this.superados = progreso.contarSuperados(idsEjercicios);
    });
    // Los textos se resuelven en render(), así que basta con repintar cuando
    // cambie el idioma.
    this.bajaIdioma = idioma.suscribir(() => this.requestUpdate());
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.bajaProgreso?.();
    this.bajaIdioma?.();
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
    if (!confirm(t('interfaz.lista.confirmReinicio'))) return;
    progreso.reiniciar();
  }

  corregir() {
    this.dispatchEvent(new CustomEvent('ir-a-correccion', { bubbles: true }));
  }

  // Vuelca el progreso a un JSON entregable (sin backend). No lleva nombre de
  // alumno (la identidad la pone Moodle al entregar) ni marca de integridad: la
  // robustez la da el visor de corrección, que re-ejecuta cada solución contra
  // los casos del ejercicio (falsear `superado` a mano es inútil). Invariante:
  // hay solución guardada si y solo si el ejercicio está superado.
  exportar() {
    const datos = {
      fecha: new Date().toISOString(),
      superados: progreso.contarSuperados(idsEjercicios),
      total: ejercicios.length,
      soluciones: progreso.solucionesGuardadas(idsEjercicios),
    };
    const blob = new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = `resultados-${datos.fecha.slice(0, 10)}.json`;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    URL.revokeObjectURL(url);
  }

  // Los temas son <details> plegables, todos abiertos de inicio. El `open` de
  // la plantilla es un atributo estático: Lit no lo reescribe al repintar, así
  // que los pliegues manuales del alumno sobreviven a los repintados de
  // progreso e idioma.
  render() {
    const grupos = ejerciciosAgrupados();
    const plural = t(this.superados === 1 ? 'interfaz.superadoSingular' : 'interfaz.superadoPlural');

    return html`
      <main class="aplicacion">
        <header class="cabecera">
          <h1 tabindex="-1">${t('interfaz.lista.titulo')}</h1>
          <p class="progreso">
            ${t('interfaz.lista.contador', {
              superados: this.superados,
              total: ejercicios.length,
              plural,
            })}
          </p>
        </header>

        ${grupos.map(
          (grupo) => html`
            <details class="tema" open>
              <summary class="tema-encabezado">
                <span class="chevron" aria-hidden="true">▸</span>
                <h2 class="tema-titulo">${grupo.tema.titulo}</h2>
              </summary>
              <p class="saber">${grupo.tema.saber}</p>
              <ul class="lista-ejercicios">
                ${grupo.ejercicios.map(({ ejercicio, indice }) => {
                  const textos = textoEjercicio(ejercicio.id);
                  return html`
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
                          <span class="tarjeta-titulo">${textos.titulo}</span>
                          <span class="tarjeta-concepto">${textos.concepto}</span>
                        </span>
                        ${progreso.estaSuperado(ejercicio.id)
                          ? html`<span class="sr-only">${t('interfaz.superadoSr')}</span>`
                          : ''}
                      </button>
                    </li>
                  `;
                })}
              </ul>
            </details>
          `,
        )}

        <footer class="pie-lista">
          <button type="button" class="boton-exportar" @click=${this.exportar}>
            <span aria-hidden="true">⬇️</span> ${t('interfaz.lista.exportar')}
          </button>
          <button type="button" class="boton-reiniciar" @click=${this.reiniciar}>
            <span aria-hidden="true">⚠️</span> ${t('interfaz.lista.reiniciar')}
          </button>
          <button type="button" class="boton-modo-profesor" @click=${this.corregir}>
            ${t('interfaz.lista.corregir')}
          </button>
        </footer>
      </main>
    `;
  }
}

customElements.define('pantalla-lista', PantallaLista);
