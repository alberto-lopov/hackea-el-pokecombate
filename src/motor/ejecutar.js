import { traducirError } from './errores.js';
import { esPokemon } from '../dominio/pokemon.js';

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
    return { ok: false, mensaje: traducirError(error) };
  }
}

// Ejecuta el código del alumno contra cada caso de prueba del ejercicio y
// devuelve un resultado estructurado por su `motivo`, sin texto de contenido: el
// motor no conoce los enunciados ni los mensajes de éxito/pista (viven en el
// catálogo i18n). Quien llama compone el mensaje a partir del motivo:
//   'superado'   → todos los casos pasan.
//   'incorrecto' → un caso no se cumple (procede mostrar la pista).
//   'error'      → el código lanzó; `mensaje` ya viene traducido por errores.js.
export function ejecutarEjercicio(ejercicio, codigo) {
  for (const caso of ejercicio.casos) {
    const mundo = ejercicio.crearMundo(caso.params ?? {});
    const ejecucion = ejecutarEnMundo(mundo, codigo);
    if (!ejecucion.ok) {
      return { superado: false, motivo: 'error', mensaje: ejecucion.mensaje, caso: caso.descripcion };
    }

    if (!caso.comprobar(mundo)) {
      return { superado: false, motivo: 'incorrecto', caso: caso.descripcion };
    }
  }

  return { superado: true, motivo: 'superado' };
}

// Saca una instantánea de los Pokémon de un mundo para alimentar las cartas de
// la escena de combate. Son copias planas (serializables: cruzan el límite de un
// Web Worker sin problema, y reasignar el array dispara el repintado reactivo en
// la vista). Los aliados se pintan antes que los rivales, de forma explícita,
// para que el orden no dependa de cómo crearMundo haya insertado las variables.
export function instantaneaCartas(mundo) {
  return Object.values(mundo.variables)
    .filter(esPokemon)
    .map((pokemon) => ({ ...pokemon }))
    .sort((a, b) => Number(a.rival) - Number(b.rival));
}
