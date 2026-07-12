import { crearPokemon } from '../dominio/pokemon.js';

// Primer ejercicio de funciones: extraer lo repetido bajo un nombre. Patrón de
// llamadas prerrellenadas: el alumno escribe la definición (el cuerpo de
// entrenar(), las dos acciones de cada día) y las llamadas vienen ya escritas,
// así la función se ejecuta y la validación sigue mirando el mundo, como
// siempre. Un for ya aprendido (s. 8) repite la rutina tantos días como diga
// el plan (desestructuración prerrellenada, nada de variables mágicas); dos
// casos con duraciones distintas descartan entrenar "a mano" fuera de la
// función: solo lo que esté en el cuerpo se repite cada día. Si el alumno
// borra la definición, las llamadas caen en el error de nombre no definido ya
// traducido. El plan no es un Pokémon (no tiene ataque), así que no se pinta
// como carta. El texto vive en el catálogo i18n por id.
export default {
  id: '19-funcion-entrenamiento',
  tema: 'funciones',
  codigoInicial: `// El plan dice cuántos días dura el entrenamiento; ya lo hemos sacado:
const { dias } = plan;

// Define la rutina diaria de Machop: machacarSaco() sube su ataque
// y meditar() sube su defensa. Escribe las dos llamadas en el cuerpo.
function entrenar() {
  ____;
  ____;
}

// Esto ya está hecho: la rutina se repite un día tras otro.
for (let dia = 1; dia <= dias; dia = dia + 1) {
  entrenar();
}
`,
  paramsMuestra: { dias: 3 },
  crearMundo(params) {
    const registro = [];
    const pokemon = crearPokemon('Machop', {
      tipo: 'Lucha',
      vida: 100,
      ataque: 40,
      defensa: 35,
    });
    const plan = { nombre: 'Plan de entrenamiento', dias: params.dias };
    return {
      variables: { pokemon, plan },
      acciones: {
        machacarSaco: () => {
          pokemon.ataque += 5;
          registro.push({
            clave: 'registro.saco',
            params: { nombre: pokemon.nombre, ataque: pokemon.ataque },
          });
        },
        meditar: () => {
          pokemon.defensa += 5;
          registro.push({
            clave: 'registro.meditar',
            params: { nombre: pokemon.nombre, defensa: pokemon.defensa },
          });
        },
      },
      registro,
    };
  },
  casos: [
    {
      descripcion: 'Plan de 2 días (ataque 40 → 50, defensa 35 → 45)',
      params: { dias: 2 },
      comprobar: (m) => m.variables.pokemon.ataque === 50 && m.variables.pokemon.defensa === 45,
    },
    {
      descripcion: 'Plan de 4 días (ataque 40 → 60, defensa 35 → 55)',
      params: { dias: 4 },
      comprobar: (m) => m.variables.pokemon.ataque === 60 && m.variables.pokemon.defensa === 55,
    },
  ],
};
