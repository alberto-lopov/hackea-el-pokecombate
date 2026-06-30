import ejercicio01 from './01-variables-ataque.js';
import ejercicio02 from './02-variables-danza-espada.js';
import ejercicio03 from './03-condicional-pocion.js';
import ejercicio04 from './04-condicional-rival.js';
import ejercicio05 from './05-bucle-while.js';
import { tituloTema } from '../i18n/index.js';

// Lista ordenada de los ejercicios de la plataforma. El orden define la
// progresión de dificultad y la navegación anterior/siguiente.
export const ejercicios = [ejercicio01, ejercicio02, ejercicio03, ejercicio04, ejercicio05];

// Temas de la pantalla de lista, en orden curricular. Cada uno agrupa los
// ejercicios cuyo campo `saber` coincide con el código del saber básico del
// Bloque A del currículo (Orden de 30 de mayo de 2023). El título de cada tema
// vive en el catálogo i18n por su código de saber.
export const temas = [
  { saber: 'PRYC.2.A.1.1' },
  { saber: 'PRYC.2.A.1.2' },
  { saber: 'PRYC.2.A.1.3' },
  { saber: 'PRYC.2.A.2.1' },
];

// Agrupa los ejercicios por tema conservando su índice global (el que usa la
// navegación) y resolviendo el título del tema en el idioma activo. Omite los
// temas sin ejercicios todavía.
export function ejerciciosAgrupados() {
  return temas
    .map((tema) => ({
      tema: { ...tema, titulo: tituloTema(tema.saber) },
      ejercicios: ejercicios
        .map((ejercicio, indice) => ({ ejercicio, indice }))
        .filter((item) => item.ejercicio.saber === tema.saber),
    }))
    .filter((grupo) => grupo.ejercicios.length > 0);
}
