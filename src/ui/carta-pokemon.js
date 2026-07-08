import { LitElement, html } from 'lit';
import { obtenerSprite } from '../motor/sprites.js';
import * as idioma from '../estado/idioma.js';
import { t } from '../i18n/index.js';
import urlSpriteRoto from './sprite-roto.svg';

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

// Normaliza el tipo a un identificador sin acentos ni mayúsculas para el
// atributo data-tipo, con el que estilos.css pinta el tag con el color canónico
// del tipo (Fuego rojizo, Agua azul…). Un tipo inventado por el alumno en los
// ejercicios de objetos que no tenga color asignado cae al neutro de reserva
// del tag (ninguna regla data-tipo casa con su slug).
function slugTipo(tipo) {
  if (typeof tipo !== 'string') return '';
  return tipo
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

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
// alumno. La foto sale del campo `sprite` del Pokémon si existe (una URL que
// pone el alumno en los ejercicios de objetos; se carga tal cual, como
// cualquier imagen que abre su navegador) y, si no, se busca por nombre en
// PokéAPI. Cuando la URL del alumno no carga, la carta enseña un sprite propio
// de imagen rota con un aviso, para que pruebe con otra dirección. El sprite es
// decorativo para el lector de pantalla (alt vacío): el nombre ya es el texto
// visible de la carta y un alt con el nombre lo anunciaría dos veces.
export class CartaPokemon extends LitElement {
  static properties = {
    pokemon: { attribute: false },
    animacion: { type: String },
    urlSprite: { state: true },
    spriteDe: { state: true },
    spriteRoto: { state: true },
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
    // La URL de `sprite` que puso el alumno no ha cargado (imagen rota).
    this.spriteRoto = false;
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
    const mismoPokemon = Boolean(anterior) && anterior.nombre === this.pokemon.nombre;
    // La foto se recarga si el Pokémon es otro (carga inicial o cambio de
    // ejercicio) o si su URL de sprite cambió (el alumno probó otra dirección).
    if (!mismoPokemon || anterior.sprite !== this.pokemon.sprite) this.cargarSprite();
    // Destellar solo los cambios del mismo Pokémon (los provocó el alumno).
    if (mismoPokemon) this.destellar(anterior, this.pokemon);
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
    const { nombre, sprite } = this.pokemon;
    this.spriteRoto = false;
    // La URL del alumno (campo `sprite`) manda sobre la búsqueda por nombre.
    if (typeof sprite === 'string' && sprite) {
      this.spriteDe = nombre;
      this.urlSprite = sprite;
      return;
    }
    // El await deja la asignación fuera del ciclo de actualización en curso.
    const url = await obtenerSprite(nombre);
    if (this.pokemon && this.pokemon.nombre === nombre) {
      this.spriteDe = nombre;
      this.urlSprite = url;
    }
  }

  // La imagen no ha cargado: si la URL la puso el alumno, se enseña el sprite
  // de imagen rota con su aviso; si venía de PokéAPI, se deja el hueco vacío.
  marcarSpriteRoto() {
    if (this.pokemon?.sprite) this.spriteRoto = true;
    else this.urlSprite = null;
  }

  render() {
    const pokemon = this.pokemon;
    if (!pokemon) return html``;

    const porcentajeVida = porcentaje(pokemon.vida, pokemon.vidaMaxima);
    // Estado derivado: un Pokémon con la vida a 0 (o menos) está debilitado,
    // fuera de combate. Se pinta atenuado y en gris (ver estilos.css), y se
    // anuncia con una etiqueta de texto visible: el estado no depende solo del
    // color (medida DUA), y el lector de pantalla la lee sin más.
    const debilitado = pokemon.vida <= 0;

    return html`
      <article
        class="carta ${pokemon.rival ? 'carta-rival' : ''} ${debilitado ? 'carta-debilitada' : ''} ${this.animacion}"
      >
        <header class="carta-cabecera">
          <span class="carta-titular">
            <span class="carta-nombre">${pokemon.mote ?? pokemon.nombre}</span>
            ${pokemon.mote ? html`<span class="carta-especie">${pokemon.nombre}</span>` : ''}
          </span>
          <span class="carta-tipo" data-tipo=${slugTipo(pokemon.tipo)}>${pokemon.tipo}</span>
        </header>
        ${pokemon.rival ? html`<p class="carta-equipo">${t('interfaz.carta.equipo')}</p>` : ''}
        ${debilitado
          ? html`<p class="carta-estado">${t('interfaz.carta.debilitado')}</p>`
          : ''}

        <div class="carta-imagen">
          ${this.spriteRoto
            ? html`<img class="sprite-roto" src=${urlSpriteRoto} alt="" />`
            : this.urlSprite && this.spriteDe === pokemon.nombre
              ? html`<img
                  src=${this.urlSprite}
                  alt=""
                  @error=${() => this.marcarSpriteRoto()}
                />`
              : html`<div class="carta-imagen-vacia"></div>`}
        </div>
        ${this.spriteRoto
          ? html`<p class="carta-imagen-rota-aviso">${t('interfaz.carta.imagenRota')}</p>`
          : ''}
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
