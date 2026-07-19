import { LitElement, html } from 'lit';
import { idsEjercicios } from '../ejercicios/indice.js';
import { ejecutarEnWorker } from '../motor/ejecutor-worker.js';
import * as idioma from '../estado/idioma.js';
import { t, textoEjercicio } from '../i18n/index.js';

// Visor de corrección (modo profesor): carga uno o varios JSON exportados por el
// alumnado y RE-EJECUTA cada solución contra los casos de su ejercicio con el
// mismo worker que usa el alumno. Así el veredicto no depende de lo que marque
// el fichero (falsear `superado` a mano es inútil: solo cuenta que el código
// pase de verdad), y de paso es evidencia para la memoria (5.2): la evaluación
// se apoya en la misma máquina de validación que el aprendizaje.
export class PantallaCorreccion extends LitElement {
  static properties = {
    entregas: { state: true },
    procesando: { state: true },
  };

  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    this.entregas = [];
    this.procesando = false;
  }

  connectedCallback() {
    super.connectedCallback();
    // Los textos se resuelven en render(): repintar al cambiar de idioma.
    this.bajaIdioma = idioma.suscribir(() => this.requestUpdate());
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.bajaIdioma?.();
  }

  // Al entrar en la pantalla el control pulsado (en la lista) se desmonta, así
  // que el foco va al título para que no caiga al body.
  firstUpdated() {
    this.querySelector('.correccion-titulo')?.focus();
  }

  volver() {
    this.dispatchEvent(new CustomEvent('ir-a-lista', { bubbles: true }));
  }

  // Procesa los ficheros elegidos uno a uno. La verificación es en serie (await
  // por solución): el worker es single-flight y dos ejecuciones simultáneas se
  // pisarían. Por lo mismo, mientras se procesa un lote no puede arrancar otro
  // (el input queda deshabilitado y esta guarda cubre la carrera del cambio en
  // vuelo). Se reasigna `entregas` tras cada fichero para ir mostrando avance.
  async alCargarFicheros(evento) {
    if (this.procesando) return;
    const ficheros = [...evento.target.files];
    // Vacía el input para poder volver a elegir el mismo fichero más tarde.
    evento.target.value = '';
    if (ficheros.length === 0) return;

    this.procesando = true;
    const entregas = [];
    for (const fichero of ficheros) {
      entregas.push(await this.procesarFichero(fichero));
      this.entregas = [...entregas];
    }
    this.procesando = false;
  }

  async procesarFichero(fichero) {
    let datos;
    try {
      datos = JSON.parse(await fichero.text());
    } catch {
      return { nombre: fichero.name, error: t('interfaz.correccion.ficheroInvalido') };
    }
    if (!datos || typeof datos.soluciones !== 'object' || datos.soluciones === null) {
      return { nombre: fichero.name, error: t('interfaz.correccion.ficheroInvalido') };
    }

    const soluciones = datos.soluciones;
    const items = [];
    // Solo las soluciones de ejercicios que existen hoy, en el orden del
    // currículo (idsEjercicios), para que la lista siga el arco didáctico.
    for (const id of idsEjercicios) {
      const codigo = soluciones[id];
      if (codigo === undefined) continue;
      const { resultado } = await ejecutarEnWorker(id, codigo);
      // errores.interno es un fallo de la plataforma (worker muerto), nunca del
      // código del alumno: ese item queda como no verificable, sin veredicto.
      const infraestructura =
        resultado.motivo === 'error' && resultado.error?.clave === 'errores.interno';
      items.push({
        id,
        titulo: textoEjercicio(id).titulo,
        codigo,
        valido: resultado.superado,
        infraestructura,
      });
    }

    return {
      nombre: fichero.name,
      fecha: datos.fecha,
      superados: datos.superados,
      total: datos.total,
      items,
      // Soluciones de ids que ya no existen (ejercicios retirados en una versión
      // posterior): se cuentan aparte, no se re-ejecutan.
      desconocidos: Object.keys(soluciones).filter((id) => !idsEjercicios.includes(id)).length,
      noEntregados: idsEjercicios.filter((id) => soluciones[id] === undefined).length,
      validos: items.filter((item) => item.valido).length,
      noVerificables: items.filter((item) => item.infraestructura).length,
    };
  }

  renderItem(item) {
    const badge = item.valido
      ? ['badge-valido', 'estadoValido']
      : item.infraestructura
        ? ['badge-neutro', 'estadoNoVerificable']
        : ['badge-invalido', 'estadoInvalido'];
    return html`
      <li class="item-correccion">
        <span class="badge ${badge[0]}">${t(`interfaz.correccion.${badge[1]}`)}</span>
        <span class="item-titulo">${item.titulo}</span>
        <details class="item-codigo">
          <summary>${t('interfaz.correccion.verCodigo')}</summary>
          <pre><code>${item.codigo}</code></pre>
        </details>
      </li>
    `;
  }

  renderEntrega(entrega) {
    if (entrega.error) {
      return html`
        <article class="entrega">
          <h2 class="entrega-titulo">${entrega.nombre}</h2>
          <p class="entrega-error">${entrega.error}</p>
        </article>
      `;
    }

    // Dos señales independientes de fraude. Una, que una solución presente no
    // verifique (casos que no pasa). Otra, que el fichero declare más superados
    // de los que trae soluciones: como la exportación honesta cumple el
    // invariante solución ⟺ superado, un `superados` mayor que las soluciones
    // presentes (las de ejercicios de hoy más las de retirados, que no podemos
    // re-ejecutar pero sí contar) solo se explica editando el recuento a mano.
    // Se cuentan las presentes, no las que verifican, para no confundir el
    // recuento inflado con una solución que falla (esa ya la marca lo anterior).
    const solucionesPresentes = entrega.items.length + entrega.desconocidos;
    const recuentoInflado =
      typeof entrega.superados === 'number' && entrega.superados > solucionesPresentes;
    // Los items no verificables (fallo de la plataforma, no del alumno) no
    // cuentan como fallo: no deben teñir la entrega con la señal de fraude.
    const conFallos =
      entrega.validos < entrega.items.length - entrega.noVerificables || recuentoInflado;
    return html`
      <article class="entrega">
        <h2 class="entrega-titulo">${entrega.nombre}</h2>
        <p class="entrega-meta">
          ${typeof entrega.fecha === 'string'
            ? t('interfaz.correccion.fecha', { fecha: entrega.fecha.slice(0, 10) })
            : ''}
          ${typeof entrega.superados === 'number' && typeof entrega.total === 'number'
            ? html`· ${t('interfaz.correccion.declarado', {
                superados: entrega.superados,
                total: entrega.total,
              })}`
            : ''}
        </p>
        <p
          class="entrega-resumen ${conFallos
            ? 'con-fallos'
            : entrega.items.length === 0
              ? 'sin-soluciones'
              : ''}"
        >
          ${t('interfaz.correccion.resumen', {
            validos: entrega.validos,
            total: entrega.items.length,
          })}
          ${entrega.noVerificables > 0
            ? html`· ${t('interfaz.correccion.noVerificables', { n: entrega.noVerificables })}`
            : ''}
          ${entrega.noEntregados > 0
            ? html`· ${t('interfaz.correccion.noEntregados', { n: entrega.noEntregados })}`
            : ''}
          ${entrega.desconocidos > 0
            ? html`· ${t('interfaz.correccion.desconocidos', { n: entrega.desconocidos })}`
            : ''}
        </p>
        ${recuentoInflado
          ? html`<p class="entrega-error">
              ${t('interfaz.correccion.recuentoInflado', {
                superados: entrega.superados,
                presentes: solucionesPresentes,
              })}
            </p>`
          : ''}
        ${entrega.items.length > 0
          ? html`<ul class="lista-correccion">
              ${entrega.items.map((item) => this.renderItem(item))}
            </ul>`
          : ''}
      </article>
    `;
  }

  render() {
    return html`
      <main class="correccion">
        <header class="correccion-cabecera">
          <button type="button" class="boton-secundario" @click=${this.volver}>
            ${t('interfaz.correccion.volver')}
          </button>
          <h1 class="correccion-titulo" tabindex="-1">${t('interfaz.correccion.titulo')}</h1>
        </header>

        <p class="correccion-intro">${t('interfaz.correccion.intro')}</p>

        <label class="boton-cargar">
          <input
            type="file"
            accept="application/json,.json"
            multiple
            class="sr-only"
            ?disabled=${this.procesando}
            @change=${this.alCargarFicheros}
          />
          ${t('interfaz.correccion.cargar')}
        </label>

        ${this.procesando
          ? html`<p class="correccion-procesando" role="status">
              ${t('interfaz.correccion.procesando')}
            </p>`
          : ''}
        ${!this.procesando && this.entregas.length === 0
          ? html`<p class="correccion-vacio">${t('interfaz.correccion.sinEntregas')}</p>`
          : ''}
        ${this.entregas.map((entrega) => this.renderEntrega(entrega))}
      </main>
    `;
  }
}

customElements.define('pantalla-correccion', PantallaCorreccion);
