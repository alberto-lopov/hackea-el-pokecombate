# CLAUDE.md (código)

Guía de la **plataforma de ejercicios** de programación gamificada con el universo Pokémon. Es el código de un Trabajo Fin de Máster (MAES, Universidad de Granada) para la asignatura "Programación y Computación" de 2.º de Bachillerato, pero este documento se sostiene por sí solo: describe la arquitectura, el contrato de los datos y las convenciones que debe seguir cualquier cambio en `src/`. Para el contexto académico y la memoria escrita, ver el `CLAUDE.md` de la raíz del repositorio.

**Idioma**: todo en castellano. Identificadores de código (variables, funciones, clases, eventos) **en español**, a propósito: el alumnado de Bachillerato está aprendiendo a programar y no debe sumar la barrera del inglés. "Pokémon" siempre con tilde.

## Arranque

Vite toma `src/` como raíz del sitio y deja la build en `dist/` (en la raíz del repo). Los comandos se ejecutan desde la raíz del repositorio:

```bash
npm install
npm run dev      # servidor de desarrollo (http://localhost:5173/)
npm run build    # build de producción a dist/
npm run preview  # servir la build
npm test         # tests del motor (Vitest, una pasada)
npm run test:watch  # tests en modo vigilancia
```

Dependencias: **Lit** (componentes), **CodeMirror 6** (`codemirror`, `@codemirror/lang-javascript`, `@codemirror/theme-one-dark`). Para tests, **Vitest** (dev).

## Arquitectura por capas

```
src/
├── dominio/    pokemon.js          modelo puro (crearPokemon, esPokemon). No depende de nadie.
├── motor/      ejecutar.js         ejecuta el código del alumno en un "mundo" (new Function).
│               errores.js          traduce errores de JS a mensajes en clave Pokémon.
│               sprites.js          sprites desde PokéAPI con caché en memoria.
├── ejercicios/ NN-*.js             un ejercicio por fichero (datos declarativos).
│               indice.js           lista ordenada, temas y agrupación por saber.
├── estado/     progreso.js         persistencia en localStorage (superados + código).
├── ui/         app-root.js         shell y única fuente de verdad de la navegación.
│               pantalla-lista.js   pantalla de inicio: ejercicios por temas.
│               pantalla-ejercicio.js  escena de combate + editor + feedback.
│               barra-lateral.js    navegación entre niveles.
│               carta-pokemon.js    carta con stats reactivos y destello.
│               editor-codigo.js    aloja CodeMirror de forma estable.
└── main.js     registra <app-root>.
```

**Dirección de dependencias** (no invertir): `dominio` no depende de nadie; `motor` solo de `dominio`; `ui` y `estado` consumen `motor`, `ejercicios` y `dominio`; `app-root` orquesta.

## Decisiones de stack (UI)

- **Lit con Light DOM**: cada componente hace `createRenderRoot() { return this; }` para renderizar en el DOM normal y reutilizar el `estilos.css` global. Consecuencia: los estilos se escriben por clase (y por nombre de tag del componente), no hay Shadow DOM ni CSS encapsulado por componente. Mantener esta línea: estilos nuevos van a `estilos.css`.
- **Componentes controlados**: `app-root` es la **única fuente de verdad** de la navegación (`pantalla`: `'lista'` | `'ejercicio'`, e `indice`). Las pantallas reciben el estado como propiedad y **emiten eventos** para pedir cambios (`seleccionar`, `navegar`, `ir-a-lista`); no mutan el estado global por su cuenta. Al añadir interacción, seguir este patrón (props hacia abajo, eventos hacia arriba).
- **CodeMirror estable**: el `EditorView` se crea una vez en `firstUpdated()` de `editor-codigo.js` sobre un contenedor fijo. Lit no debe recrear ni re-renderizar ese nodo. No mover `<editor-codigo>` de sitio en las plantillas ni envolverlo en condicionales que lo destruyan.

## Accesibilidad (mantener al añadir UI)

La accesibilidad es una medida de atención a la diversidad (DUA) de la propuesta, así que cualquier UI nueva debe conservar estas reglas, no solo las pantallas actuales:

- **Landmarks y encabezados**: cada pantalla tiene **un solo `<main>`** y **un solo `<h1>`**. La barra lateral es una **única `<nav aria-label>`** (no varias); el panel de descripción es un `<aside aria-label>`. No metas `<nav>` por grupo ni encabezados que rompan la jerarquía (`<h1>` y luego `<h2>`, sin saltos).
- **Orden de lectura = orden del DOM**: el orden en el DOM manda para teclado y lector de pantalla. En la pantalla de ejercicio la descripción (título + enunciado) va **primero en el DOM** y se coloca a la derecha con `order` en CSS. Si necesitas recolocar algo visualmente, hazlo con CSS (`order`, grid), nunca reordenando el DOM a costa del orden lógico.
- **Información que no dependa solo de color o icono**: lo que se comunica con un icono decorativo se duplica para lector de pantalla con texto `.sr-only` (utilidad en `estilos.css`). Ejemplo: el `✔` de "superado" va `aria-hidden` y al lado un `<span class="sr-only"> (superado)</span>`.
- **Foco visible**: nunca quites el `outline` de los focos de teclado. El estilo de foco vive en `estilos.css` (`:focus-visible` de alto contraste). La única excepción documentada es el contenedor de CodeMirror, que gestiona su propio foco.
- **Gestión de foco en transiciones de pantalla**: cuando una navegación **desmonta** el control que se pulsó (lista ↔ ejercicio), mueve el foco a un punto sensato (el `<h1>`, con `tabindex="-1"`) para que no caiga al `body`. Cuando el control **sigue montado** (prev/next, saltos en la barra) **no** muevas el foco: robarlo obligaría a re-tabular.
- **Botones de solo icono**: deben tener nombre accesible (texto visible, o `.sr-only` si el icono va solo); los emojis/iconos puramente decorativos se marcan `aria-hidden`. El nivel activo de la barra lleva `aria-current="page"`.

## Contrato del objeto ejercicio

Cada fichero `ejercicios/NN-*.js` exporta por defecto un objeto con esta forma. Al añadir uno, respetar los nombres de campo:

```js
export default {
  id: '04-condicional-rival',     // único; coincide con el nombre del fichero. Clave de persistencia.
  concepto: 'Condicionales',      // etiqueta corta visible en la lista.
  saber: 'PRYC.2.A.1.2',          // saber del currículo; agrupa el ejercicio en un tema (ver indice.js).
  titulo: 'Plantar cara a Team Rocket',
  enunciado: '…',                 // qué se pide, en lenguaje del alumno.
  codigoInicial: `…`,             // andamiaje del codebox (ver convenciones abajo).
  exito: '¡…!',                   // mensaje al superar.
  pista: '…',                     // mensaje cuando falla la comprobación.
  paramsMuestra: { … },           // opcional: params para el mundo que se muestra al cargar.
  crearMundo(params) {            // construye el "mundo" del ejercicio.
    const pokemon = crearPokemon('Pikachu', { … });
    return {
      variables: { pokemon, … },  // se inyectan por nombre en el código del alumno.
      acciones: { golpear: () => { … } },  // funciones disponibles para el alumno.
    };
  },
  casos: [                        // uno o más; con varios casos se fuerza una condición.
    { descripcion: '…', params: { … }, comprobar: (m) => m.variables.pokemon.vida === 100 },
  ],
};
```

Cómo se ejecuta (ver `motor/ejecutar.js`): por cada caso se crea un mundo nuevo con `crearMundo(caso.params)`, se ejecuta el código del alumno con `new Function` en modo estricto inyectando `variables` y `acciones` como parámetros nombrados, y se llama a `caso.comprobar(mundo)` sobre el mundo ya mutado. Falla al primer caso que no pase. Las cartas que se pintan son los valores de `variables` que `esPokemon()` reconoce como Pokémon (tienen `nombre` y `ataque`); el resto de variables no se dibujan.

**Discriminación con varios casos**: si la tarea es un condicional, añade un caso donde la condición sea falsa y otro donde sea verdadera, con `comprobar` distintos. Así un código sin condición (que actúe siempre) falla uno de los casos. Ejemplo en `03-condicional-pocion.js` y `04-condicional-rival.js`.

## Convenciones de andamiaje (importante)

El codebox arranca con `codigoInicial`: código guiado donde el alumno solo completa lo justo. Reglas para que la dificultad sea progresiva y no se expongan conceptos antes de tiempo:

- **Huecos `____`** (cuatro guiones bajos): marcan lo que el alumno sustituye. Si ejecuta sin rellenarlos, `motor/errores.js` los detecta (patrón `/^_+$/`) y da un mensaje específico ("te has dejado un hueco"), en vez del genérico de variable inexistente. Usar siempre `____` para los huecos.
- **Las líneas que tocan propiedades de objetos van prerrellenadas.** El alumno solo escribe lo que el `saber` del ejercicio pide practicar (una variable, una expresión, una condición). No le pidas escribir `pokemon.algo = …` antes de haber visto objetos.
- **Para exponer a un objeto un dato que el alumno necesita, usa desestructuración prerrellenada**, nunca variables inyectadas "mágicas" desde `crearMundo`. Es decir, prefiere:
  ```js
  const { ataque } = pokemon;   // el alumno ve de dónde sale el dato
  ```
  en lugar de devolver `variables: { pokemon, ataque: pokemon.ataque }` (la variable aparecería de la nada). Esta decisión es deliberada: el andamiaje debe ser honesto sobre el origen de cada valor.
- **Enemigos (Team Rocket)**: la variable del rival se llama `pokemonEnemigo`, y se crea con `crearPokemon(nombre, { …, rival: true })`. El flag `rival` lo usa `carta-pokemon` para pintarlo distinto (borde rojizo y etiqueta "Team Rocket"). Cuando hay dos o más cartas, la escena muestra un separador "VS".
- **Progresión**: el ejercicio 01 no muestra ninguna sintaxis de propiedad (variable pura: declarar y asignar un literal). A partir del 02 ya se usa desestructuración prerrellenada para leer datos del Pokémon.

## Añadir un ejercicio nuevo

1. Crear `ejercicios/NN-descripcion.js` siguiendo el contrato y las convenciones de andamiaje.
2. Importarlo en `ejercicios/indice.js` y añadirlo al array `ejercicios` (su posición define el orden de dificultad y la navegación).
3. Si estrena un `saber` que aún no está en `temas` (en `indice.js`), añadir el tema en su orden curricular.
4. `npm run build` para validar. Probar en `npm run dev` (con "Reiniciar mi progreso" se descarta el código guardado y se ve el andamiaje nuevo).

## Motor y errores

- `ejecutarEnMundo(mundo, codigo)`: crea `new Function(...nombres, '"use strict";\\n' + codigo)` con los nombres de `variables`+`acciones`, lo ejecuta y devuelve `{ ok }` o `{ ok: false, mensaje }`. El modo estricto evita que una asignación a algo no declarado cree un global silencioso. Es un sandbox ligero, de uso educativo (sin adversario hostil).
- `traducirError(error)` (en `errores.js`): convierte los errores de JS más comunes a mensajes en clave Pokémon. Es una capa fina; ampliarla si aparecen errores frecuentes nuevos.

El motor es funciones puras (sin DOM), así que está cubierto por tests: `motor/ejecutar.test.js` y `motor/errores.test.js` (Vitest, junto a los ficheros que prueban). Cubren la ejecución y mutación del mundo, el modo estricto, la discriminación entre casos, la detección de huecos `____` y la validación de un ejercicio real. Al tocar el motor o la traducción de errores, mantén y amplía estos tests; corre `npm test`.

## Estado y persistencia

`estado/progreso.js` guarda en `localStorage` bajo la clave `pokemon-programacion`, con formato `{ superados: { [id]: true }, codigo: { [id]: codigo }, ultimo: id }`. API: `codigoGuardado`, `guardarCodigo`, `borrarCodigo`, `estaSuperado`, `marcarSuperado`, `desmarcarSuperado`, `contarSuperados`, `recordarUltimo`, `olvidarUltimo`, `ultimoEjercicio`, `reiniciar`. Mantiene un espejo en memoria y reescribe el almacén en cada cambio. El campo `ultimo` es el id del ejercicio donde está el alumno (se olvida al volver a la lista): `app-root` lo lee en su constructor para reabrir ese ejercicio si recarga la página, y cae a la lista si el id ya no existe.

Es además un **store observable**: cada mutación pasa por `guardar()`, que persiste y luego avisa a los oyentes. Un componente que dependa del progreso (lista, barra lateral, contador) se suscribe con `suscribir(oyente)` en `connectedCallback` y se da de baja con la función que devuelve en `disconnectedCallback`. Así ninguna vista cachea una copia desincronizada ni necesita saber de las demás: superar o reiniciar un ejercicio en cualquier sitio repinta todas. No leas el progreso una sola vez en el constructor esperando que se mantenga al día; suscríbete.

## Commits

Este código se publicará algún día como repositorio independiente (licencia GNU). Por eso, en el repo del TFM, **un commit es de código o de documentación, nunca mezcla ambos**: los commits que tocan código (`src/`, `package.json`, `vite.config.js`) llevan el prefijo **`[code]`**; los de documentación no. Mensajes en español, en infinitivo, breves.

## Seguimiento

`ROADMAP.md` (en esta misma carpeta) lleva el registro ligero de lo construido y lo pendiente, en orden de prioridad. Consultarlo y mantenerlo al día al cerrar tareas.
