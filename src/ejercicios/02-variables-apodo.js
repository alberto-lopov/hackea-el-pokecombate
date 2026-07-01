import { crearPokemon } from '../dominio/pokemon.js';

// Ejercicio de tipos de datos: el texto (string). El alumno asigna un texto
// entre comillas (el mote, que aparece como nombre en la carta) y lo une con
// otro usando `+` para formar el grito (que aparece en un globo bajo el sprite),
// así el `+` de cadenas se practica de verdad (concatenación, no suma). Ambos
// resultados son visibles en la UI. La comprobación acepta cualquier apodo no
// vacío pero exige que la unión con el movimiento sea correcta.
// El texto (titulo, concepto, enunciado, exito, pista) vive en el catálogo i18n.
const FINAL_GRITO = ' usa Impactrueno';

export default {
  id: '02-variables-apodo',
  tema: 'variables',
  codigoInicial: `// Pikachu entra en combate y quieres darle un apodo.
// 1. Escribe un apodo entre comillas (por ejemplo "Rayo").
const apodo = ____;

// 2. Su movimiento estrella ya está aquí:
const movimiento = "Impactrueno";

// 3. Une las partes para formar su grito de guerra.
//    Sustituye ____ por: apodo + " usa " + movimiento
const grito = ____;

// Esto ya está hecho: Pikachu adopta el apodo y lanza su grito.
pokemon.mote = apodo;
pokemon.grito = grito;
`,
  crearMundo() {
    const pokemon = crearPokemon('Pikachu', { tipo: 'Eléctrico', vida: 100, ataque: 55 });
    return { variables: { pokemon }, acciones: {} };
  },
  casos: [
    {
      descripcion: 'Apodo y grito de guerra',
      comprobar: (m) => {
        const { mote, grito } = m.variables.pokemon;
        return (
          typeof mote === 'string' &&
          mote.length > 0 &&
          typeof grito === 'string' &&
          grito.endsWith(FINAL_GRITO) &&
          grito.length > FINAL_GRITO.length
        );
      },
    },
  ],
};
