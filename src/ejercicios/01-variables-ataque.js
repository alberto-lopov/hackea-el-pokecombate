import { crearPokemon } from '../dominio/pokemon.js';

// Ejercicio de variables: asignar un valor literal a una propiedad.
export default {
  id: '01-variables-ataque',
  concepto: 'Variables',
  saber: 'PRYC.2.A.1.1',
  pokemon: 'pikachu',
  titulo: 'El ataque de Pikachu',
  enunciado:
    'Pikachu va a entrar en combate, pero su ataque es demasiado bajo. Cambia su ataque para que valga 100.',
  codigoInicial: '// Sube el ataque de Pikachu a 100\n',
  exito: '¡Genial! El ataque de Pikachu ahora es 100. Está listo para luchar.',
  pista: 'Asigna el valor con: pokemon.ataque = 100',
  crearMundo() {
    const pokemon = crearPokemon('Pikachu', { tipo: 'Eléctrico', vida: 100, ataque: 30 });
    return { variables: { pokemon }, acciones: {} };
  },
  casos: [{ descripcion: 'Combate', comprobar: (m) => m.variables.pokemon.ataque === 100 }],
};
