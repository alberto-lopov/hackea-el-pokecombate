import { crearPokemon } from '../dominio/pokemon.js';

// Primer ejercicio de for: la repetición con un número fijo de vueltas, el
// complemento del while (12), que repite mientras se cumpla una condición.
// Doble Patada golpea exactamente dos veces, así que el contador es la forma
// natural. El esqueleto trae el for entero salvo el límite, para presentar
// sus tres partes (inicio, condición, paso) sin pedir aún que se escriban; el
// caso comprueba la vida exacta del rival, de modo que pasarse o quedarse
// corto de patadas falla. El texto vive en el catálogo i18n por id.
export default {
  id: '13-bucle-for-doble-patada',
  tema: 'bucles',
  codigoInicial: `// Hitmonlee usa Doble Patada: exactamente DOS patadas seguidas.
// Un for repite su cuerpo un número fijo de veces con un contador:
// empieza en 1, sigue mientras se cumpla la condición y crece al
// final de cada vuelta. Completa el límite para patear 2 veces.
for (let patada = 1; patada <= ____; patada = patada + 1) {
  patear();
}
`,
  crearMundo() {
    const registro = [];
    const pokemon = crearPokemon('Hitmonlee', {
      tipo: 'Lucha',
      vida: 100,
      ataque: 30,
    });
    const pokemonEnemigo = crearPokemon('Koffing', {
      tipo: 'Veneno',
      vida: 100,
      rival: true,
    });
    return {
      variables: { pokemon, pokemonEnemigo },
      acciones: {
        // Cada patada deja su entrada en el registro: las vueltas del for se
        // ven una a una en la carta del entrenador, como en el while.
        patear: () => {
          pokemonEnemigo.vida -= pokemon.ataque;
          registro.push({
            clave: 'registro.patada',
            params: {
              atacante: pokemon.nombre,
              defensor: pokemonEnemigo.nombre,
              dano: pokemon.ataque,
            },
          });
        },
      },
      registro,
    };
  },
  casos: [
    {
      descripcion: 'Dos patadas exactas (100 − 2 × 30 = 40)',
      comprobar: (m) => m.variables.pokemonEnemigo.vida === 40,
    },
  ],
};
