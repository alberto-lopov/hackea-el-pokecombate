import { crearPokemon } from '../dominio/pokemon.js';

// Ejercicio de variables: asignar un valor literal a una propiedad.
export default {
  id: '01-variables-ataque',
  concepto: 'Variables',
  saber: 'PRYC.2.A.1.1',
  titulo: 'El ataque de Pikachu',
  enunciado:
    'Pikachu va a entrar en combate, pero su ataque es demasiado bajo. Declara una variable con el valor 100; el código ya está preparado para usarla y subir su ataque.',
  codigoInicial: `// Pikachu necesita más fuerza para el combate.
// 1. Sustituye ____ por el ataque que quieres darle (100).
const ataqueNuevo = ____;

// 2. Esto ya está hecho: tu variable sube el ataque de Pikachu.
pokemon.ataque = ataqueNuevo;
`,
  exito: '¡Genial! El ataque de Pikachu ahora es 100. Está listo para luchar.',
  pista: 'En lugar de ____ escribe el número 100.',
  crearMundo() {
    const pokemon = crearPokemon('Pikachu', { tipo: 'Eléctrico', vida: 100, ataque: 30 });
    return { variables: { pokemon }, acciones: {} };
  },
  casos: [{ descripcion: 'Combate', comprobar: (m) => m.variables.pokemon.ataque === 100 }],
};
