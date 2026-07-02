import { LitElement, html } from 'lit';
import { obtenerSprite } from '../motor/sprites.js';
import * as idioma from '../estado/idioma.js';
import { t } from '../i18n/index.js';

function porcentaje(valor, maximo) {
  // Un máximo no positivo daría NaN en el ancho de la barra (width: NaN%).
  if (!(maximo > 0)) return 0;
  return Math.max(0, Math.min(100, (valor / maximo) * 100));
}

// Stats que se pintan como un simple número bajo la vida. La vida va aparte
// porque además lleva barra y su propio formato (actual/máxima). Las
// etiquetas van fijas en español a propósito, FUERA del catálogo i18n: nombran
// los mismos datos que el alumno maneja en el código (pokemon.ataque,
// pokemon.defensa, vida), y el código no se traduce (mismo límite deliberado
// que el codebox); traducirlas rompería la correspondencia carta ↔ código.
// Añadir un stat numérico nuevo es agregar una entrada aquí: el render y el
// destello lo recogen solos.
const STATS_SIMPLES = [
  { clave: 'ataque', etiqueta: 'Ataque' },
  { clave: 'defensa', etiqueta: 'Defensa' },
];

// Stats que pueden destellar al cambiar: la vida más los simples.
const STATS_DESTELLABLES = ['vida', ...STATS_SIMPLES.map((stat) => stat.clave)];

// Color de la barra de vida según la vida restante: verde por defecto, amarillo
// por debajo del 50 % y rojo por debajo del 25 %.
function claseVida(porcentajeVida) {
  if (porcentajeVida < 25) return 'barra-vida-baja';
  if (porcentajeVida < 50) return 'barra-vida-media';
  return 'barra-vida-alta';
}

// Carta de un Pokémon: nombre, tipo, sprite y stats (vida, ataque, defensa) con
// barras. Los stats son reactivos: al pasarle un nuevo objeto pokemon, la carta
// se repinta y las barras reflejan los cambios que ha producido el código del
// alumno. Carga su propio sprite a partir del nombre del Pokémon. El sprite es
// decorativo para el lector de pantalla (alt vacío): el nombre ya es el texto
// visible de la carta y un alt con el nombre lo anunciaría dos veces.
export class CartaPokemon extends LitElement {
  static properties = {
    pokemon: { attribute: false },
    animacion: { type: String },
    urlSprite: { state: true },
    spriteDe: { state: true },
    destellos: { state: true },
  };

  createRenderRoot() {
    return this;
  }

  constructor() {
    super();
    this.pokemon = null;
    this.animacion = '';
    this.urlSprite = null;
    // Nombre del Pokémon al que pertenece urlSprite, para no mostrar el sprite
    // anterior mientras llega el nuevo al cambiar de ejercicio.
    this.spriteDe = null;
    // Stats que acaban de cambiar y deben destellar (p. ej. { ataque: true }).
    this.destellos = {};
  }

  // Los textos de la carta (etiquetas de stats, Team Rocket) se resuelven en
  // render(): repintar al cambiar el idioma, como el resto de vistas con texto.
  connectedCallback() {
    super.connectedCallback();
    this.bajaIdioma = idioma.suscribir(() => this.requestUpdate());
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.bajaIdioma?.();
  }

  updated(propiedades) {
    if (!propiedades.has('pokemon') || !this.pokemon) return;
    const anterior = propiedades.get('pokemon');
    if (!anterior || anterior.nombre !== this.pokemon.nombre) {
      // Pokémon distinto (carga inicial o cambio de ejercicio): solo cargar el
      // sprite, sin destellar (los cambios no los ha provocado el alumno).
      this.cargarSprite();
      return;
    }
    this.destellar(anterior, this.pokemon);
  }

  // Marca para destellar los stats cuyo número ha cambiado respecto al estado
  // anterior del mismo Pokémon. Reinicia la animación quitando las clases y
  // volviéndolas a poner para que se dispare aunque destellaran ya antes.
  destellar(anterior, actual) {
    const cambiados = STATS_DESTELLABLES.filter((stat) => anterior[stat] !== actual[stat]);
    if (cambiados.length === 0) return;
    this.destellos = {};
    requestAnimationFrame(() => {
      this.destellos = Object.fromEntries(cambiados.map((stat) => [stat, true]));
    });
  }

  async cargarSprite() {
    const nombre = this.pokemon.nombre;
    // El await deja la asignación fuera del ciclo de actualización en curso.
    const url = await obtenerSprite(nombre);
    if (this.pokemon && this.pokemon.nombre === nombre) {
      this.spriteDe = nombre;
      this.urlSprite = url;
    }
  }

  render() {
    const pokemon = this.pokemon;
    if (!pokemon) return html``;

    const porcentajeVida = porcentaje(pokemon.vida, pokemon.vidaMaxima);

    return html`
      <article class="carta ${pokemon.rival ? 'carta-rival' : ''} ${this.animacion}">
        <header class="carta-cabecera">
          <span class="carta-titular">
            <span class="carta-nombre">${pokemon.mote ?? pokemon.nombre}</span>
            ${pokemon.mote ? html`<span class="carta-especie">${pokemon.nombre}</span>` : ''}
          </span>
          <span class="carta-tipo">${pokemon.tipo}</span>
        </header>
        ${pokemon.rival ? html`<p class="carta-equipo">${t('interfaz.carta.equipo')}</p>` : ''}

        <div class="carta-imagen">
          ${this.urlSprite && this.spriteDe === pokemon.nombre
            ? html`<img src=${this.urlSprite} alt="" />`
            : html`<div class="carta-imagen-vacia"></div>`}
        </div>
        ${pokemon.grito
          ? html`<p class="carta-grito"><span aria-hidden="true">💬</span> ${pokemon.grito}</p>`
          : ''}

        <dl class="carta-stats">
          <div class="stat stat-vida">
            <dt>Vida</dt>
            <dd>
              <span class="stat-numero ${this.destellos.vida ? 'destello' : ''}"
                >${pokemon.vida}/${pokemon.vidaMaxima}</span
              >
              <span class="barra">
                <span
                  class="barra-relleno ${claseVida(porcentajeVida)}"
                  style="width:${porcentajeVida}%"
                ></span>
              </span>
            </dd>
          </div>
          ${STATS_SIMPLES.map(
            (stat) => html`
              <div class="stat">
                <dt>${stat.etiqueta}</dt>
                <dd>
                  <span class="stat-numero ${this.destellos[stat.clave] ? 'destello' : ''}"
                    >${pokemon[stat.clave]}</span
                  >
                </dd>
              </div>
            `,
          )}
        </dl>
      </article>
    `;
  }
}

customElements.define('carta-pokemon', CartaPokemon);
