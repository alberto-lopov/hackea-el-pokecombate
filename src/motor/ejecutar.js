import { traducirError } from './errores.js';

// Ejecuta el código del alumno contra cada caso de prueba del ejercicio y
// devuelve el resultado. El código se inyecta en una función con las variables
// y acciones del "mundo" como parámetros nombrados (sandbox ligero con
// new Function; uso educativo, sin adversario hostil). El modo estricto evita
// que una asignación a algo no declarado cree una variable global silenciosa.
export function ejecutarEjercicio(ejercicio, codigo) {
  for (const caso of ejercicio.casos) {
    const mundo = ejercicio.crearMundo(caso.params ?? {});
    const api = { ...mundo.variables, ...mundo.acciones };
    const nombres = Object.keys(api);
    const valores = Object.values(api);

    try {
      const funcion = new Function(...nombres, '"use strict";\n' + codigo);
      funcion(...valores);
    } catch (error) {
      return { superado: false, mensaje: traducirError(error), caso: caso.descripcion };
    }

    if (!caso.comprobar(mundo)) {
      const pista = ejercicio.pista ?? 'Aún no es correcto. Inténtalo de nuevo.';
      return { superado: false, mensaje: pista, caso: caso.descripcion };
    }
  }

  return { superado: true, mensaje: ejercicio.exito ?? '¡Bien hecho!' };
}
