import { crearPokemon } from '../dominio/pokemon.js';

// Ejercicio de tipos de datos: el texto (string). El alumno asigna un texto
// entre comillas y lo une con otro usando `+` (concatenación, no suma). La
// comprobación acepta cualquier apodo no vacío pero exige que la unión con el
// movimiento sea correcta, así el `+` de cadenas se practica de verdad.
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

// 3. Une las partes para formar su grito de combate.
//    Sustituye ____ por: apodo + " usa " + movimiento
const grito = ____;

// Esto ya está hecho: Pikachu anuncia su grito.
pokemon.grito = grito;
`,
  crearMundo() {
    const pokemon = crearPokemon('Pikachu', { tipo: 'Eléctrico', vida: 100, ataque: 55 });
    return { variables: { pokemon }, acciones: {} };
  },
  casos: [
    {
      descripcion: 'Grito de combate',
      comprobar: (m) => {
        const { grito } = m.variables.pokemon;
        return (
          typeof grito === 'string' &&
          grito.endsWith(FINAL_GRITO) &&
          grito.length > FINAL_GRITO.length
        );
      },
    },
  ],
};
