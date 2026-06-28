import { crearPokemon } from '../dominio/pokemon.js';

// Ejercicio de operadores y expresiones: calcular un valor a partir del actual.
export default {
  id: '02-variables-danza-espada',
  concepto: 'Operadores y expresiones',
  saber: 'PRYC.2.A.1.1',
  pokemon: 'scyther',
  titulo: 'Danza Espada',
  enunciado:
    'Scyther usa Danza Espada y duplica su ataque. Su ataque vale ahora 50: usa una expresión para dejarlo en el doble.',
  codigoInicial: '// Duplica el ataque de Scyther usando su valor actual\n',
  exito: '¡Increíble! Scyther ha duplicado su ataque hasta 100.',
  pista: 'Multiplica el valor actual: pokemon.ataque = pokemon.ataque * 2',
  crearMundo() {
    const pokemon = crearPokemon('Scyther', { tipo: 'Bicho', vida: 100, ataque: 50 });
    return { variables: { pokemon }, acciones: {} };
  },
  casos: [{ descripcion: 'Combate', comprobar: (m) => m.variables.pokemon.ataque === 100 }],
};
