import { crearPokemon } from '../dominio/pokemon.js';

// Ejercicio de la distinción constante/variable. El nivel cambia con el tiempo,
// así que se declara con `let` (prerrellenado: una `const` no se podría
// reasignar) y el alumno practica la reasignación. Da sentido a por qué unas
// cosas son variables y otras constantes.
// El texto (titulo, concepto, enunciado, exito, pista) vive en el catálogo i18n.
export default {
  id: '04-variables-subir-nivel',
  tema: 'variables',
  codigoInicial: `// Pikachu gana experiencia y sube de nivel.
// Su nivel va a cambiar, por eso se declara con let (una const no se reasigna).
let nivel = 5;

// Súbele un nivel reasignando la variable.
// Sustituye ____ por: nivel + 1
nivel = ____;

// Esto ya está hecho: guarda el nivel en Pikachu.
pokemon.nivel = nivel;
`,
  crearMundo() {
    const pokemon = crearPokemon('Pikachu', { tipo: 'Eléctrico', vida: 100, ataque: 55 });
    return { variables: { pokemon }, acciones: {} };
  },
  casos: [
    {
      descripcion: 'Sube de nivel',
      comprobar: (m) => m.variables.pokemon.nivel === 6,
    },
  ],
};
