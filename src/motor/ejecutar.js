import { clasificarError } from './errores.js';
import { esPokemon, normalizarPokemon } from '../dominio/pokemon.js';

// Ejecuta el código del alumno dentro de un mundo concreto, inyectando sus
// variables y acciones como parámetros nombrados (sandbox ligero con
// new Function; uso educativo, sin adversario hostil). El modo estricto evita
// que una asignación a algo no declarado cree una variable global silenciosa.
// Devuelve si la ejecución terminó sin error; el mundo recibido queda mutado
// por el código del alumno, de modo que quien llama puede leer el resultado.
export function ejecutarEnMundo(mundo, codigo) {
  const api = { ...mundo.variables, ...mundo.acciones };
  const nombres = Object.keys(api);
  const valores = Object.values(api);

  try {
    const funcion = new Function(...nombres, '"use strict";\n' + codigo);
    funcion(...valores);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: clasificarError(error) };
  }
}

// Ejecuta el código del alumno contra cada caso de prueba del ejercicio y
// devuelve un resultado estructurado por su `motivo`, sin texto de contenido: el
// motor no conoce los enunciados ni los mensajes de éxito/pista (viven en el
// catálogo i18n). Quien llama compone el mensaje a partir del motivo:
//   'superado'   → todos los casos pasan.
//   'incorrecto' → un caso no se cumple (procede mostrar la pista).
//   'error'      → el código lanzó; `error` es la { clave, params } que decide
//                  errores.js, y la vista la traduce con t().
export function ejecutarEjercicio(ejercicio, codigo) {
  for (const caso of ejercicio.casos) {
    const mundo = ejercicio.crearMundo(caso.params ?? {});
    const ejecucion = ejecutarEnMundo(mundo, codigo);
    if (!ejecucion.ok) {
      return { superado: false, motivo: 'error', error: ejecucion.error, caso: caso.descripcion };
    }

    if (!caso.comprobar(mundo)) {
      return { superado: false, motivo: 'incorrecto', caso: caso.descripcion };
    }
  }

  return { superado: true, motivo: 'superado' };
}

// Se queda solo con los datos primitivos (texto, número, booleano) de un
// Pokémon: es lo único que las cartas pintan y lo único que se garantiza
// serializable a través del Web Worker. Un Pokémon definido por el alumno (POO)
// puede traer métodos asignados en su constructor, y una función haría reventar
// el postMessage con DataCloneError.
function datosPrimitivos(pokemon) {
  return Object.fromEntries(
    Object.entries(pokemon).filter(
      ([, valor]) => valor === null || ['string', 'number', 'boolean'].includes(typeof valor),
    ),
  );
}

// Saca una instantánea de los Pokémon de un mundo para alimentar las cartas de
// la escena de combate. Son copias planas y serializables (cruzan el límite de
// un Web Worker sin problema, y reasignar el array dispara el repintado
// reactivo en la vista): cada Pokémon se normaliza (uno a medio hacer, como los
// que definirá el alumno en POO, se completa con los defaults de crearPokemon)
// y se reduce a sus datos primitivos. Una variable que sea una lista (el equipo
// de los ejercicios de estructuras de datos) aporta como cartas los Pokémon que
// contiene, en su orden. Los aliados se pintan antes que los rivales, de forma
// explícita, para que el orden no dependa de cómo crearMundo haya insertado las
// variables.
export function instantaneaCartas(mundo) {
  return Object.values(mundo.variables)
    .flatMap((valor) => (Array.isArray(valor) ? valor : [valor]))
    .filter(esPokemon)
    .map((pokemon) => datosPrimitivos(normalizarPokemon(pokemon)))
    .sort((a, b) => Number(a.rival) - Number(b.rival));
}

// Saca una copia serializable del registro de combate de un mundo: los eventos
// { clave, params } que las acciones del ejercicio fueron empujando a
// mundo.registro mientras el código del alumno las llamaba. Como con las
// cartas, son solo datos (la clave apunta al catálogo i18n y los params son
// primitivos que pone el propio ejercicio, nunca prosa ni valores del alumno):
// cruzan el worker sin problema y la vista compone el texto con t(). Un mundo
// sin registro (ejercicios sin acciones narradas) da la lista vacía.
export function instantaneaRegistro(mundo) {
  return (mundo.registro ?? []).map((evento) => ({ clave: evento.clave, params: { ...evento.params } }));
}
