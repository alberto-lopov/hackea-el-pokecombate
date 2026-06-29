import { LitElement, html } from 'lit';
import { obtenerSprite } from '../motor/sprites.js';

function porcentaje(valor, maximo) {
  return Math.max(0, Math.min(100, (valor / maximo) * 100));
}

// Color de la barra de PS según la vida restante: verde por defecto, amarillo
// por debajo del 50 % y rojo por debajo del 25 %.
function claseVida(porcentajeVida) {
  if (porcentajeVida < 25) return 'barra-vida-baja';
  if (porcentajeVida < 50) return 'barra-vida-media';
  return 'barra-vida-alta';
}

// Carta de un Pokémon: nombre, tipo, sprite y stats (PS, ataque, defensa) con
// barras. Los stats son reactivos: al pasarle un nuevo objeto pokemon, la carta
// se repinta y las barras reflejan los cambios que ha producido el código del
// alumno. Carga su propio sprite a partir del nombre del Pokémon.
export class CartaPokemon extends LitElement {
  static properties = {
    pokemon: { attribute: false },
    animacion: { type: String },
    urlSprite: { state: true },
    spriteDe: { state: true },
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
  }

  updated(propiedades) {
    if (!propiedades.has('pokemon') || !this.pokemon) return;
    const anterior = propiedades.get('pokemon');
    if (!anterior || anterior.nombre !== this.pokemon.nombre) {
      this.cargarSprite();
    }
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
      <article class="carta ${this.animacion}">
        <header class="carta-cabecera">
          <span class="carta-nombre">${pokemon.nombre}</span>
          <span class="carta-tipo">${pokemon.tipo}</span>
        </header>

        <div class="carta-imagen">
          ${this.urlSprite && this.spriteDe === pokemon.nombre
            ? html`<img src=${this.urlSprite} alt=${pokemon.nombre} />`
            : html`<div class="carta-imagen-vacia"></div>`}
        </div>

        <dl class="carta-stats">
          <div class="stat stat-vida">
            <dt>PS</dt>
            <dd>
              <span class="stat-numero">${pokemon.vida}/${pokemon.vidaMaxima}</span>
              <span class="barra">
                <span
                  class="barra-relleno ${claseVida(porcentajeVida)}"
                  style="width:${porcentajeVida}%"
                ></span>
              </span>
            </dd>
          </div>
          <div class="stat">
            <dt>Ataque</dt>
            <dd><span class="stat-numero">${pokemon.ataque}</span></dd>
          </div>
          <div class="stat">
            <dt>Defensa</dt>
            <dd><span class="stat-numero">${pokemon.defensa}</span></dd>
          </div>
        </dl>
      </article>
    `;
  }
}

customElements.define('carta-pokemon', CartaPokemon);
