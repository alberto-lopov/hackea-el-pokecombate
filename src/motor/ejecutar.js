import { traducirError } from './errores.js';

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
// devuelve el resultado (superado o no, con su mensaje).
export function ejecutarEjercicio(ejercicio, codigo) {
  for (const caso of ejercicio.casos) {
    const mundo = ejercicio.crearMundo(caso.params ?? {});
    const ejecucion = ejecutarEnMundo(mundo, codigo);
    if (!ejecucion.ok) {
      return { superado: false, mensaje: ejecucion.mensaje, caso: caso.descripcion };
    }

    if (!caso.comprobar(mundo)) {
      const pista = ejercicio.pista ?? 'Aún no es correcto. Inténtalo de nuevo.';
      return { superado: false, mensaje: pista, caso: caso.descripcion };
    }
  }

  return { superado: true, mensaje: ejercicio.exito ?? '¡Bien hecho!' };
}
