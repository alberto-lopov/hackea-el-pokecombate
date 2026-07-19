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
├── dominio/    pokemon.js          modelo puro (crearPokemon, esPokemon, normalizarPokemon). No depende de nadie.
├── motor/      ejecutar.js         ejecuta el código del alumno en un "mundo" (new Function); saca la instantánea de cartas.
│               worker.js           Web Worker: ejecuta el código en un hilo aparte (lo que un bucle infinito no puede colgar).
│               ejecutor-worker.js  cliente del worker en el hilo principal: lanza el trabajo y aborta por timeout.
│               errores.js          clasifica los errores de JS en claves del catálogo i18n.
│               sprites.js          sprites desde PokéAPI con caché en memoria.
├── ejercicios/ NN-*.js             un ejercicio por fichero (solo mecánica; el texto va en i18n).
│               indice.js           lista ordenada, temas y agrupación por saber.
├── i18n/       index.js            resolutor del idioma activo: t(), tituloTema(), textoEjercicio().
│               es.js, en.js        catálogos por idioma (interfaz, errores, registro, temas, ejercicios).
├── estado/     progreso.js         persistencia en localStorage (superados + código).
│               idioma.js           idioma activo (store observable, persistido).
├── ui/         app-root.js         shell y única fuente de verdad de la navegación.
│               pantalla-lista.js   pantalla de inicio: ejercicios por temas.
│               pantalla-ejercicio.js  escena de combate + editor + feedback.
│               barra-lateral.js    navegación entre niveles.
│               carta-pokemon.js    carta con stats reactivos y destello.
│               carta-entrenador.js el alumno en escena: sprite (Red) + registro de combate.
│               selector-idioma.js  selector del idioma de la interfaz (barra superior global).
│               editor-codigo.js    aloja CodeMirror de forma estable.
│               formato-texto.js    marcado ligero (backticks → código) para los enunciados.
└── main.js     registra <app-root>.
```

**Dirección de dependencias** (no invertir): `dominio` no depende de nadie; `motor` solo de `dominio` (devuelve claves i18n como datos, sin importar `i18n`); `i18n` solo de `estado/idioma`; `ui`, `estado` y `ejercicios` consumen `motor`, `i18n`, `ejercicios` y `dominio`; `app-root` orquesta.

## Decisiones de stack (UI)

- **Lit con Light DOM**: cada componente hace `createRenderRoot() { return this; }` para renderizar en el DOM normal y reutilizar el `estilos.css` global. Consecuencia: los estilos se escriben por clase (y por nombre de tag del componente), no hay Shadow DOM ni CSS encapsulado por componente. Mantener esta línea: estilos nuevos van a `estilos.css`.
- **Componentes controlados**: `app-root` es la **única fuente de verdad** de la navegación (`pantalla`: `'lista'` | `'ejercicio'`, e `indice`). Las pantallas reciben el estado como propiedad y **emiten eventos** para pedir cambios (`seleccionar`, `navegar`, `ir-a-lista`); no mutan el estado global por su cuenta. Al añadir interacción, seguir este patrón (props hacia abajo, eventos hacia arriba).
- **CodeMirror estable**: el `EditorView` se crea una vez en `firstUpdated()` de `editor-codigo.js` sobre un contenedor fijo. Lit no debe recrear ni re-renderizar ese nodo. No mover `<editor-codigo>` de sitio en las plantillas ni envolverlo en condicionales que lo destruyan.

## Correspondencia código ↔ escena (principio de diseño)

La escena de combate (las cartas) es la **representación visual del estado que el alumno manipula desde el código**: cada dato que pinta una carta es una propiedad que el código del ejercicio lee o muta, y ver el efecto de ejecutar el propio código (stats reactivos, destello del stat que cambia) es el mecanismo central de feedback de la plataforma. Para que esa correlación se entienda a primera vista, cualquier UI nueva respeta estas reglas:

- **Mismo nombre a los dos lados.** Una etiqueta de la carta que nombra un dato del código usa la misma palabra que el identificador: `pokemon.ataque` → "Ataque", `pokemon.defensa` → "Defensa". No se renombra por estética ni se traduce con la i18n (el código va en español y sus etiquetas lo siguen; ver el límite deliberado en la sección de i18n). Por esta regla la barra de vida se etiqueta "Vida" y no "PS" (el término del canon Pokémon): la propiedad es `vida` y los enunciados dicen `vida < 20`.
- **Nada cambia en la carta sin causa en el código.** Los destellos y animaciones responden a cambios producidos por la ejecución del código del alumno (o a la carga de otro ejercicio), nunca a estado inventado por la vista.
- **La narrativa es libre y traducible.** Lo que no nombra datos del código ("Team Rocket", el grito, los mensajes de éxito/pista, el registro de combate de la carta del entrenador) es ambientación: vive en el catálogo i18n y puede localizarse sin romper la correspondencia. Aun así, la narrativa también obedece a la regla anterior: la carta del entrenador solo cuenta acciones que el código del alumno ejecutó de verdad.

## Accesibilidad (mantener al añadir UI)

La accesibilidad es una medida de atención a la diversidad (DUA) de la propuesta, así que cualquier UI nueva debe conservar estas reglas, no solo las pantallas actuales:

- **Landmarks y encabezados**: cada pantalla tiene **un solo `<main>`** y **un solo `<h1>`**. La barra lateral es una **única `<nav aria-label>`** (no varias); el panel de descripción es un `<aside aria-label>`. No metas `<nav>` por grupo ni encabezados que rompan la jerarquía (`<h1>` y luego `<h2>`, sin saltos).
- **Orden de lectura = orden del DOM**: el orden en el DOM manda para teclado y lector de pantalla. En la pantalla de ejercicio la descripción (título + enunciado) va **primero en el DOM** y se coloca a la derecha con `order` en CSS. Si necesitas recolocar algo visualmente, hazlo con CSS (`order`, grid), nunca reordenando el DOM a costa del orden lógico.
- **Información que no dependa solo de color o icono**: lo que se comunica con un icono decorativo se duplica para lector de pantalla con texto `.sr-only` (utilidad en `estilos.css`). Ejemplo: el `✔` de "superado" va `aria-hidden` y al lado un `<span class="sr-only"> (superado)</span>`.
- **Foco visible**: nunca quites el `outline` de los focos de teclado. El estilo de foco vive en `estilos.css` (`:focus-visible` de alto contraste). La única excepción documentada es el contenedor de CodeMirror, que gestiona su propio foco.
- **Gestión de foco en transiciones de pantalla**: cuando una navegación **desmonta** el control que se pulsó (lista ↔ ejercicio), mueve el foco a un punto sensato (el `<h1>`, con `tabindex="-1"`) para que no caiga al `body`. Cuando el control **sigue montado** (prev/next, saltos en la barra) **no** muevas el foco: robarlo obligaría a re-tabular.
- **Botones de solo icono**: deben tener nombre accesible (texto visible, o `.sr-only` si el icono va solo); los emojis/iconos puramente decorativos se marcan `aria-hidden`. El nivel activo de la barra lleva `aria-current="page"`.

## Contrato del objeto ejercicio

Cada fichero `ejercicios/NN-*.js` exporta por defecto un objeto **solo con la mecánica**; el texto visible (titulo, concepto, enunciado, exito, pista) vive en el catálogo i18n indexado por `id` (ver la sección de i18n). Al añadir uno, respetar los nombres de campo:

```js
export default {
  id: '08-condicional-rival',     // único; coincide con el nombre del fichero. Clave de persistencia y de texto i18n.
  tema: 'condicionales',          // tema didáctico; agrupa el ejercicio y se mapea a un saber del currículo (ver indice.js).
  codigoInicial: `…`,             // andamiaje del codebox, en español (ver convenciones abajo).
  paramsMuestra: { … },           // opcional: params para el mundo que se muestra al cargar.
  crearMundo(params) {            // construye el "mundo" del ejercicio.
    const registro = [];          // opcional: registro de combate (ver abajo).
    const pokemon = crearPokemon('Pikachu', { … });
    return {
      variables: { pokemon, … },  // se inyectan por nombre en el código del alumno.
      acciones: {                 // funciones disponibles para el alumno.
        golpear: () => {
          …
          registro.push({ clave: 'registro.golpe', params: { atacante: pokemon.nombre, … } });
        },
      },
      registro,                   // opcional: la carta del entrenador lo narra.
    };
  },
  casos: [                        // uno o más; con varios casos se fuerza una condición.
    { descripcion: '…', params: { … }, comprobar: (m) => m.variables.pokemon.vida === 100 },
  ],
};
```

Cómo se ejecuta (ver `motor/ejecutar.js`): por cada caso se crea un mundo nuevo con `crearMundo(caso.params)`, se ejecuta el código del alumno con `new Function` en modo estricto inyectando `variables` y `acciones` como parámetros nombrados, y se llama a `caso.comprobar(mundo)` sobre el mundo ya mutado. Falla al primer caso que no pase. Las cartas que se pintan son los valores de `variables` que `esPokemon()` reconoce como Pokémon (tienen `nombre` y `ataque`); una variable que sea una **lista** (el `equipo` de los ejercicios de estructuras de datos) aporta como cartas los Pokémon que contiene, en su orden; el resto de variables no se dibujan. Un Pokémon puede llevar un campo opcional **`sprite`** (URL de imagen, un string que cruza el worker sin más): la carta lo prefiere sobre la búsqueda por nombre en PokéAPI y, si la URL no carga, enseña un sprite propio de imagen rota con un aviso para que el alumno pruebe otra dirección. Es la vía de los Pokémon inventados en los ejercicios de objetos (la URL es contenido que trae el alumno y carga su navegador, como cualquier imagen de la web; la plataforma no la aloja ni la redistribuye).

**Discriminación con varios casos**: si la tarea es un condicional, añade un caso donde la condición sea falsa y otro donde sea verdadera, con `comprobar` distintos. Así un código sin condición (que actúe siempre) falla uno de los casos. Ejemplo en `07-condicional-pocion.js` y `08-condicional-rival.js`.

**Registro de combate (opcional)**: si el ejercicio tiene acciones que merecen narración (usar una poción, golpear…), `crearMundo` crea un array `registro`, lo devuelve en el mundo y cada acción empuja un evento **`{ clave, params }`** al ejecutarse: la clave apunta al catálogo i18n (sección `registro`) y los params son **primitivos que pone el propio ejercicio** (nombres, daño), nunca prosa. Excepción deliberada: si el dato viene de un objeto construido por el alumno (el mote de su Pokémon en los ejercicios de objetos), la acción lo coerciona a primitivo con `String(...)` antes de empujarlo. La carta del entrenador (`ui/carta-entrenador.js`) resuelve cada clave con `t()` y muestra el log de la última ejecución; así la mecánica y el texto siguen separados (mismo patrón que los errores) y el registro cruza el worker como datos planos. La pantalla la monta **solo en los ejercicios con registro**, a la **izquierda** de la escena (el alumno como personaje: sprite de Red y el log debajo; antes de la primera ejecución, un aviso). Un bucle deja una entrada por iteración, lo que hace visible cuántas veces se repitió. Ejemplos en `07`, `08` y `12`.

## Convenciones de andamiaje (importante)

El codebox arranca con `codigoInicial`: código guiado donde el alumno solo completa lo justo. Reglas para que la dificultad sea progresiva y no se expongan conceptos antes de tiempo:

- **Huecos `____`** (cuatro guiones bajos): marcan lo que el alumno sustituye. Si ejecuta sin rellenarlos, `motor/errores.js` los detecta (patrón `/^_+$/`) y da un mensaje específico ("te has dejado un hueco"), en vez del genérico de variable inexistente. Usar siempre `____` para los huecos.
- **Las líneas que tocan propiedades de objetos van prerrellenadas.** El alumno solo escribe lo que el `saber` del ejercicio pide practicar (una variable, una expresión, una condición). No le pidas escribir `pokemon.algo = …` antes de haber visto objetos.
- **Para exponer a un objeto un dato que el alumno necesita, usa desestructuración prerrellenada**, nunca variables inyectadas "mágicas" desde `crearMundo`. Es decir, prefiere:
  ```js
  const { ataque } = pokemon;   // el alumno ve de dónde sale el dato
  ```
  en lugar de devolver `variables: { pokemon, ataque: pokemon.ataque }` (la variable aparecería de la nada). Esta decisión es deliberada: el andamiaje debe ser honesto sobre el origen de cada valor.
- **Enemigos (Team Rocket)**: la variable del rival se llama `pokemonEnemigo`, y se crea con `crearPokemon(nombre, { …, rival: true })`. El flag `rival` lo usa `carta-pokemon` para pintarlo distinto (borde rojizo y etiqueta "Team Rocket"). Cuando la escena tiene aliados y rivales, un separador "VS" divide los dos bandos (los aliados van siempre delante); una escena solo de aliados, como el equipo, no lleva separador.
- **Progresión**: el ejercicio 01 no muestra ninguna sintaxis de propiedad (variable pura: declarar y asignar un literal). A partir del 02 ya se usa desestructuración prerrellenada para leer datos del Pokémon.

## Añadir un ejercicio nuevo

1. Crear `ejercicios/NN-descripcion.js` con la mecánica (sin texto), siguiendo el contrato y las convenciones de andamiaje.
2. Añadir su texto a `i18n/es.js` en `ejercicios['NN-descripcion']` (`concepto`, `titulo`, `enunciado` con backticks para el código, `exito`, `pista`).
3. Importarlo en `ejercicios/indice.js` y añadirlo al array `ejercicios` (su posición define el orden de dificultad y la navegación).
4. Si estrena un `tema` que aún no está en la tabla `temas` (en `indice.js`), añadir ahí su entrada `{ tema, saber }` (la tabla mapea cada tema a un saber del currículo) y su título en `i18n/es.js → temas`. Un mismo saber puede tener varios temas (p. ej. A.1.2 → condicionales, bucles, estructuras de datos): cada tema es una sección propia en la lista y la barra lateral.
5. `npm run build` para validar. Probar en `npm run dev` (con "Reiniciar mi progreso" se descarta el código guardado y se ve el andamiaje nuevo).

## Motor y errores

- `ejecutarEnMundo(mundo, codigo)`: crea `new Function(...nombres, '"use strict";\\n' + codigo)` con los nombres de `variables`+`acciones`, lo ejecuta y devuelve `{ ok }` o `{ ok: false, error: { clave, params } }`. El modo estricto evita que una asignación a algo no declarado cree un global silencioso. Es un sandbox ligero, de uso educativo (sin adversario hostil).
- `ejecutarEjercicio(ejercicio, codigo)`: ejecuta contra cada caso y devuelve un **resultado estructurado por su `motivo`**, sin texto de contenido: `{ superado: true, motivo: 'superado' }`, `{ superado: false, motivo: 'incorrecto', caso }` o `{ superado: false, motivo: 'error', error: { clave, params }, caso }`. El motor no conoce los enunciados ni los mensajes de éxito/pista; quien llama (ver `mensajeResultado` en `pantalla-ejercicio.js`) compone el mensaje a partir del motivo, sacando `exito`/`pista` del catálogo i18n, usando genéricos de reserva y traduciendo el error con `t(error.clave, error.params)`.
- `clasificarError(error)` (en `errores.js`): decide la **clave** del error (`errores.*`) y devuelve `{ clave, params }`, nunca texto: la traducción la hace la vista en el hilo principal, donde el idioma activo es el correcto (mismo patrón que el registro de combate). Es una capa fina; ampliarla si aparecen errores frecuentes nuevos (la clave aquí, el texto en los catálogos de `i18n/`).
- `instantaneaCartas(mundo)` (en `ejecutar.js`): saca las copias planas de los Pokémon del mundo que se pintan como cartas (filtra por `esPokemon`, ordena aliados antes que rivales). Cada copia se normaliza con `normalizarPokemon` (un Pokémon a medio hacer, como los que define el alumno en POO, se completa con los defaults de `crearPokemon`) y se reduce a sus datos primitivos: los métodos que el alumno asigne a su objeto no viajan (una función rompería el `postMessage` del worker con `DataCloneError`). Es pura y serializable; la usan tanto la vista (cartas iniciales) como el worker (cartas tras ejecutar).
- `instantaneaRegistro(mundo)` (en `ejecutar.js`): copia serializable de `mundo.registro`, los eventos `{ clave, params }` que las acciones empujaron mientras el código del alumno las llamaba (ver el registro de combate en el contrato del ejercicio). Lista vacía si el mundo no tiene registro.

**Ejecución en Web Worker (importante).** La vista **no** llama a `ejecutarEjercicio` directamente: el código del alumno corre en un Web Worker (`motor/worker.js`) a través del cliente `ejecutarEnWorker(id, codigo)` (`motor/ejecutor-worker.js`), que es **asíncrono**. El motivo es que un bucle infinito (`while (true) {}`) congelaría la pestaña; al correr en un hilo aparte, el hilo principal lo aborta con `worker.terminate()` si supera el timeout (2 s) y devuelve `motivo: 'timeout'`. Tras un timeout el worker queda inservible y se recrea perezosamente en la siguiente ejecución.

La ejecución **entera** vive en el worker (validación de casos + mundo de muestra para las cartas), no solo el `new Function`. Es obligado: `postMessage` usa *structured clone*, que **no serializa funciones**, así que `crearMundo`, las `acciones` y `comprobar` (funciones de los módulos de ejercicio) no cruzan el límite del worker. El worker importa `ejercicios/indice.js` e intercambia solo datos planos: recibe `{ id, codigo }` y devuelve `{ resultado, cartas, registro }` (en timeout, `cartas` y `registro` llegan `null` y la vista conserva los anteriores). Las funciones del motor (`ejecutarEjercicio`, `ejecutarEnMundo`, `instantaneaCartas`) **no cambian de firma**: el worker es transporte que las invoca, y así siguen siendo puras y testeables en Node. Los errores cruzan el worker como datos (`{ clave, params }`, ver `clasificarError`), igual que el registro: el worker no traduce nada (no tiene `localStorage` ni puede saber el idioma activo), la vista traduce en el hilo principal. El `onmessage` entero va en un try/catch (un throw fuera de `ejecutarEnMundo`, como un getter del alumno que lanza en un `comprobar` o una instantánea, responde como error del trabajo con su `jobId` en vez de matar la conversación) y un oyente de `error` del propio worker corta la propagación de los throws diferidos del alumno (un `setTimeout` que lanza tras responder): el evento `error` solo llega al hilo principal cuando el worker está muerto de verdad (falló al evaluar sus módulos), que es el único caso en el que el cliente lo desecha y recrea.

El motor es funciones puras (sin DOM), así que está cubierto por tests: `motor/ejecutar.test.js` y `motor/errores.test.js` (Vitest, junto a los ficheros que prueban). Cubren la ejecución y mutación del mundo, el modo estricto, la discriminación entre casos por `motivo`, la detección de huecos `____` y la validación de un ejercicio real. Al tocar el motor o la clasificación de errores, mantén y amplía estos tests; corre `npm test`.

## Estado y persistencia

`estado/progreso.js` guarda en `localStorage` bajo la clave `pokemon-programacion`, con formato `{ superados: { [id]: true }, codigo: { [id]: codigo }, soluciones: { [id]: codigo }, ultimo: id }`. API: `codigoGuardado`, `guardarCodigo`, `borrarCodigo`, `estaSuperado`, `marcarSuperado`, `desmarcarSuperado`, `solucionGuardada`, `contarSuperados(idsExistentes)` (cuenta solo sobre los ids que se le pasan, normalmente `idsEjercicios` del índice, para que las marcas de ejercicios retirados no inflen el contador), `recordarUltimo`, `olvidarUltimo`, `ultimoEjercicio`, `reiniciar`. Mantiene un espejo en memoria y reescribe el almacén en cada cambio. `codigo` es el borrador vivo del editor (se guarda mientras el alumno escribe); `soluciones` es el código con el que superó cada ejercicio, que `marcarSuperado(id, codigo)` escribe y solo se borra al desmarcar o reiniciar (invariante: hay solución si y solo si está superado; es la base de la futura exportación de resultados al profesor). El campo `ultimo` es el id del ejercicio donde está el alumno (se olvida al volver a la lista): `app-root` lo lee en su constructor para reabrir ese ejercicio si recarga la página, y cae a la lista si el id ya no existe.

Es además un **store observable**: cada mutación pasa por `guardar()`, que persiste y luego avisa a los oyentes. Un componente que dependa del progreso (lista, barra lateral, contador) se suscribe con `suscribir(oyente)` en `connectedCallback` y se da de baja con la función que devuelve en `disconnectedCallback`. Así ninguna vista cachea una copia desincronizada ni necesita saber de las demás: superar o reiniciar un ejercicio en cualquier sitio repinta todas. No leas el progreso una sola vez en el constructor esperando que se mantenga al día; suscríbete.

## Internacionalización (i18n)

**Todo el texto visible está externalizado** a un catálogo por idioma, para que añadir un idioma sea **añadir un fichero** y no recablear las vistas (medida DUA de representación múltiple). Hay dos idiomas: español (por defecto) e inglés, con selector en la barra superior global (`ui/selector-idioma.js`, montado por `app-root`, que también mantiene `<html lang>` y el `<title>` alineados con el idioma activo).

- **`estado/idioma.js`**: store observable del idioma activo (mismo patrón que `progreso.js`), persistido en `localStorage` (`pokemon-idioma`), seguro sin almacenamiento (Node/tests caen a `'es'`). API: `idiomaActual`, `cambiarIdioma`, `suscribir`. Hoy `IDIOMAS = ['es', 'en']`.
- **`i18n/es.js` y `i18n/en.js`**: los catálogos, en secciones `interfaz` (chrome), `errores` (mensajes del motor), `registro` (entradas del registro de combate), `temas` (título por identificador de tema) y `ejercicios` (texto por id del ejercicio: `concepto`, `titulo`, `enunciado`, `exito`, `pista`). **Añadir un idioma = añadir `i18n/<código>.js` con la misma forma y registrarlo en `index.js`**; un test de paridad en `i18n/index.test.js` vigila que los catálogos tengan exactamente las mismas claves. En el inglés, los identificadores y valores del código citados en los enunciados se quedan en español (se glosan entre paréntesis cuando hace falta) y la narrativa usa las frases canónicas inglesas de Pokémon ("It's super effective!", "fainted", "I choose you!").
- **`i18n/index.js`**: `t(clave, params)` baja por ruta de puntos (`'interfaz.lista.titulo'`) e interpola `{marcadores}`; si la clave no existe devuelve la propia clave (el fallo se ve en pantalla). `tituloTema(tema)` resuelve el título de un tema por su identificador. `textoEjercicio(id)` devuelve el bundle de texto del ejercicio.
- **Regla**: ningún literal visible nuevo se escribe en una vista; va al catálogo y se lee con `t()` / `textoEjercicio()`. No se traducen los códigos de saber (`PRYC.2.A.x`) ni los identificadores del código.
- **Límite deliberado (codebox y stats de la carta)**: el `codigoInicial` (código y sus comentarios) **se queda en español** en el fichero de ejercicio, no se externaliza. El alumno programa con identificadores en español por diseño; la traducción cubre las consignas, no el código. Por la misma razón, las **etiquetas de stats de la carta** (Vida, Ataque, Defensa) van fijas en español fuera del catálogo: nombran los mismos datos que el alumno maneja en el código (`pokemon.ataque`, `vida < 20`), y traducirlas rompería la correspondencia carta ↔ código. Documentar así la medida en la memoria, sin venderla como localización total.
- **Enunciado con formato**: el `enunciado` admite marcado ligero con comillas invertidas (`` `vida < 20` `` → `<code>`), que `ui/formato-texto.js` convierte en nodos Lit seguros (texto escapado, sin `unsafeHTML`). Al redactar enunciados, envuelve en backticks los nombres, llamadas y valores de código.

## Commits

Este código se publicará algún día como repositorio independiente (licencia GNU). Por eso, en el repo del TFM, **un commit es de código o de documentación, nunca mezcla ambos**: los commits que tocan código (`src/`, `package.json`, `vite.config.js`) llevan el prefijo **`[code]`**; los de documentación no. Mensajes en español, en infinitivo, breves.

## Seguimiento

`ROADMAP.md` (en esta misma carpeta) lleva el registro ligero de lo construido y lo pendiente, en orden de prioridad. Consultarlo y mantenerlo al día al cerrar tareas.
