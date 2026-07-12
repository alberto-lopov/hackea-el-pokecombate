import ejercicio01 from './01-variables-ataque.js';
import ejercicio02 from './02-variables-apodo.js';
import ejercicio03 from './03-variables-estado.js';
import ejercicio04 from './04-variables-subir-nivel.js';
import ejercicio05 from './05-variables-danza-espada.js';
import ejercicio06 from './06-variables-dano.js';
import ejercicio07 from './07-condicional-pocion.js';
import ejercicio08 from './08-condicional-rival.js';
import ejercicio09 from './09-condicional-curar-atacar.js';
import ejercicio10 from './10-condicional-ventaja-tipo.js';
import ejercicio11 from './11-condicional-plan-combate.js';
import ejercicio12 from './12-bucle-while.js';
import ejercicio13 from './13-bucle-for-doble-patada.js';
import ejercicio14 from './14-bucle-for-golpes-furia.js';
import ejercicio15 from './15-equipo-recuento.js';
import ejercicio16 from './16-equipo-mas-fuerte.js';
import ejercicio17 from './17-equipo-centro-pokemon.js';
import ejercicio18 from './18-equipo-fichas.js';
import ejercicio19 from './19-funcion-entrenamiento.js';
import ejercicio20 from './20-funcion-botiquin.js';
import ejercicio21 from './21-funcion-dano.js';
import ejercicio22 from './22-objeto-pokemon.js';
import ejercicio23 from './23-clase-pokemon.js';
import { tituloTema } from '../i18n/index.js';

// Lista ordenada de los ejercicios de la plataforma. El orden define la
// progresión de dificultad y la navegación anterior/siguiente.
export const ejercicios = [ejercicio01, ejercicio02, ejercicio03, ejercicio04, ejercicio05, ejercicio06, ejercicio07, ejercicio08, ejercicio09, ejercicio10, ejercicio11, ejercicio12, ejercicio13, ejercicio14, ejercicio15, ejercicio16, ejercicio17, ejercicio18, ejercicio19, ejercicio20, ejercicio21, ejercicio22, ejercicio23];

// Ids de los ejercicios existentes, para las consultas de progreso que deben
// ignorar ids retirados (ver estado/progreso.js → contarSuperados).
export const idsEjercicios = ejercicios.map((ejercicio) => ejercicio.id);

// Temas de la pantalla de lista, en orden didáctico. Cada tema agrupa los
// ejercicios cuyo campo `tema` coincide, y se mapea a un saber básico del Bloque
// A del currículo (Orden de 30 de mayo de 2023). Un mismo saber puede dividirse
// en varios temas (p. ej. A.1.2 → condicionales, bucles y estructuras de datos)
// para que cada concepto sea una sección propia en la lista y la barra lateral,
// aunque compartan código de saber. El título de cada tema vive en el catálogo
// i18n por su identificador; el saber se muestra junto a él.
export const temas = [
  { tema: 'variables', saber: 'PRYC.2.A.1.1' },
  { tema: 'condicionales', saber: 'PRYC.2.A.1.2' },
  { tema: 'bucles', saber: 'PRYC.2.A.1.2' },
  { tema: 'estructuras-datos', saber: 'PRYC.2.A.1.2' },
  { tema: 'funciones', saber: 'PRYC.2.A.1.3' },
  { tema: 'objetos', saber: 'PRYC.2.A.2.1' },
];

// Correspondencia tema → saber del currículo, para mostrar el código de saber
// junto al ejercicio. La tabla `temas` es la única fuente de esta relación: el
// ejercicio solo declara su `tema`, no repite el saber.
const saberPorTema = Object.fromEntries(temas.map((t) => [t.tema, t.saber]));
export function saberDeTema(tema) {
  return saberPorTema[tema];
}

// Agrupa los ejercicios por tema conservando su índice global (el que usa la
// navegación) y resolviendo el título del tema en el idioma activo. Omite los
// temas sin ejercicios todavía.
export function ejerciciosAgrupados() {
  return temas
    .map((tema) => ({
      tema: { ...tema, titulo: tituloTema(tema.tema) },
      ejercicios: ejercicios
        .map((ejercicio, indice) => ({ ejercicio, indice }))
        .filter((item) => item.ejercicio.tema === tema.tema),
    }))
    .filter((grupo) => grupo.ejercicios.length > 0);
}
