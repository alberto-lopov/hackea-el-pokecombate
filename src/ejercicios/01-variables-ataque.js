import { crearPokemon } from '../dominio/pokemon.js';

// Ejercicio de variables: asignar un valor literal a una propiedad. El texto
// (titulo, concepto, enunciado, exito, pista) vive en el catálogo i18n por id.
export default {
  id: '01-variables-ataque',
  saber: 'PRYC.2.A.1.1',
  codigoInicial: `// Pikachu necesita más fuerza para el combate.
// 1. Sustituye ____ por el ataque que quieres darle (100).
const ataqueNuevo = ____;

// 2. Esto ya está hecho: tu variable sube el ataque de Pikachu.
pokemon.ataque = ataqueNuevo;
`,
  crearMundo() {
    const pokemon = crearPokemon('Pikachu', { tipo: 'Eléctrico', vida: 100, ataque: 30 });
    return { variables: { pokemon }, acciones: {} };
  },
  casos: [{ descripcion: 'Combate', comprobar: (m) => m.variables.pokemon.ataque === 100 }],
};
