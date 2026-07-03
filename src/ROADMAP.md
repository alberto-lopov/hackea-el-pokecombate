# Roadmap de la plataforma

Seguimiento ligero de lo construido y lo pendiente en la plataforma de ejercicios. Marca: `[x]` hecho · `[~]` en curso · `[ ]` pendiente.

Orden de ataque (de más a menos crítico/irreversible): arquitectura base → cartas → pantallas/sidebar → diseño didáctico → contenido.

## 1. Arquitectura base (Lit)

- [x] Capas separadas: `dominio` (modelo puro), `motor` (ejecución/errores/sprites), `ejercicios` (datos declarativos), `ui` (componentes), `estado` (persistencia).
- [x] Migración a **Lit**: `app-root`, `pantalla-ejercicio`, `editor-codigo` (aloja CodeMirror de forma estable). Light DOM para reutilizar `estilos.css`.
- [x] Extraer la persistencia a `estado/progreso.js` (fuera de `main.js`).
- [x] API de ejercicio "mundo" (`variables` + `acciones` + `casos`).
- [x] Contrato/forma explícita del objeto ejercicio: documentado en `CLAUDE.md` (forma de los campos, `crearMundo`, `casos`, cómo añadir un ejercicio).

## 2. Visualización de combate (cartas)

- [x] Componente `carta-pokemon`: sprite + nombre + tipo + stats (vida, ataque, defensa) con barras. Los stats son **reactivos**: reflejan los cambios que produce el código del alumno.
- [x] El código se ejecuta sobre un "mundo de muestra" (`ejecutarEnMundo` en `motor/ejecutar.js`) para que la carta muestre el estado resultante, aunque la validación no se supere.
- [x] Sprite del Pokémon vía PokéAPI con caché en memoria (la carta carga el suyo desde el nombre).
- [x] Animaciones CSS de acierto y fallo (ahora sobre la carta).
- [x] Soportar varios Pokémon en escena: el render pinta una carta por Pokémon del mundo, con separador VS, y el rival (Team Rocket) se distingue con borde rojizo y etiqueta. Estrenado en el ejercicio 04.
- [x] Resaltar el stat concreto que cambia (flash al variar un número), como refuerzo visual.
- [ ] **Estado "debilitado" (fuera de combate) cuando la vida llega a 0.** Estado derivado en `carta-pokemon` (`pokemon.vida <= 0`) que alterna una clase en la carta (`.carta.debilitada`); estilos en `estilos.css` (Light DOM, por clase). Diseño sugerido: velo semitransparente oscuro sobre la carta + sprite en escala de grises (`filter: grayscale`) + etiqueta "Debilitado". A11y (DUA): no comunicar el estado solo por color/opacidad; añadir texto `.sr-only` "(debilitado)" como ya se hace con el ✔ de superado, y cuidar el contraste. Sirve igual para aliados y rivales (mismo componente). Útil sobre todo en el bucle `while` (el rival cae a 0) y en combates con varios Pokémon. Terminología "debilitado", no "muerto" (canon Pokémon y registro adecuado al alumnado).
- [x] **Carta de entrenador (narración/registro).** Carta del entrenador (`carta-entrenador`) como *log* de combate de la última ejecución, alimentada por un **canal de registro**: `crearMundo` crea un array `registro` en el mundo, las acciones empujan eventos `{ clave, params }` al ejecutarse (sin prosa: la clave apunta al catálogo i18n, sección `registro`, y los params los pone el ejercicio) y el worker lo devuelve como datos planos junto a las cartas (contrato documentado en `CLAUDE.md`). Instrumentados 07 (poción), 08 y 09 (golpes); en el `while` del 09 cada golpe es una entrada de la lista numerada, lo que **hace visibles las iteraciones del bucle**. La carta sale solo en los ejercicios con canal de registro, a la **izquierda** de la escena (el alumno como personaje: sprite de Red, servido por Pokémon Showdown, y el log debajo); antes de la primera ejecución muestra un aviso. A11y (DUA): texto estático, no roba el foco ni es región `aria-live` (el resultado ya lo anuncia el feedback con `role="status"`). **Decisión**: el **grito** se queda en la carta del Pokémon, no se muda aquí como sugería la idea original: `pokemon.grito` es estado que el alumno asigna al Pokémon en el código y su globo bajo el sprite es la representación de ese estado (principio código ↔ escena); la carta del entrenador narra acciones, no muestra estado.
- [ ] **Color de fondo del tag de tipo según el tipo del Pokémon.** Hoy el tag de tipo es neutro; darle el color canónico de cada tipo (Fuego rojizo, Agua azul, Planta verde, Eléctrico amarillo…). Mapa tipo → color aplicado por clase/atributo en el tag (`estilos.css`, por clase; el tipo no cambia, es estático). Cubrir los 18 tipos (o al menos los usados) con un neutro de reserva para tipos desconocidos. A11y (DUA): garantizar el **contraste** texto/fondo (texto oscuro o claro según el tipo, criterio WCAG AA), no fiarlo solo al color.

## 3. Navegación y pantallas

- [x] Anterior / siguiente con botones y contador de superados.
- [x] Persistencia de superados y del último código por ejercicio en `localStorage`. El código se guarda mientras el alumno escribe (con un pequeño retardo y volcado al navegar, desmontar u ocultar la página), no solo al pulsar Ejecutar.
- [x] Guardar también el código con el que se **superó** cada ejercicio (`soluciones`, aparte del borrador vivo): la solución sobrevive aunque el alumno siga trasteando después, y se borra al desmarcar o reiniciar.
- [ ] **Exportar los resultados al profesor.** Volcar el progreso (ejercicios superados + su solución guardada, ya persistida en `soluciones`) a un formato entregable desde la propia app, sin backend: descarga de fichero o texto para copiar/pegar. Decisiones pendientes: formato (JSON para corregir con herramienta vs. texto/Markdown legible directamente), identificación del alumno (campo de nombre al exportar) y si conviene alguna marca de integridad ligera. Ligado a la evaluación de la propuesta (cap. 5/6 de la memoria).
- [x] Botón para reiniciar el progreso (borra superados y código guardado) en la pantalla de lista, con confirmación.
- [x] Botón para reiniciar el codebox al código inicial del ejercicio (descarta lo guardado para ese ejercicio), para poder repetirlo o probar otras cosas. Con confirmación.
- [x] `app-root` con estado de pantalla (lista ↔ ejercicio) como única fuente de verdad de la navegación; las pantallas son componentes controlados (reciben índice, emiten eventos).
- [x] `barra-lateral`: navegación entre niveles desde la pantalla de ejercicio, con el nivel actual resaltado.
- [x] `pantalla-lista`: ejercicios agrupados por temas (saberes `PRYC.2.A.x`), con superados señalizados.
- [ ] Temas plegables (collapsible) en la lista y/o la barra lateral, con el del ejercicio actual abierto por defecto, para que el grupo de niveles no ocupe tanto cuando crezcan.
- [x] Rediseñar el layout de la pantalla de ejercicio en tres zonas: navegación (barra lateral) · centro (anterior/siguiente arriba, cartas de combate y codebox) · descripción del ejercicio a la derecha.

## 4. Diseño didáctico de ejercicios

- [x] Andamiaje del codebox: texto inicial guiado (comentarios + huecos `____` que el alumno completa), para no exponerle conceptos que aún no ha visto. El motor reconoce los `____` sin rellenar y da un mensaje específico.
- [x] Rediseñar el ejercicio 01 para no exigir POO antes de tiempo (la línea `pokemon.ataque =` viene prerrellenada; el alumno solo declara y asigna una variable). Mismo criterio aplicado al 02 (expresión sobre `ataqueActual`) y al 03 (condición sobre `vida`), exponiendo el dato como variable plana para no leer propiedades.
- [x] Campo de saber por ejercicio mapeado a los saberes `PRYC.2.A.x` del currículo: ya cubierto por el campo `saber` existente (fuente: `docs/meta/indicaciones_05_propuesta/contextualizacion/curriculo_oficial_pyc_orden30mayo2023.md`).
- [x] **Enunciado con formato (no texto plano).** El `enunciado` admite marcado ligero con comillas invertidas (`` `usarPocion()` ``, `` `vida < 20` `` → código en monoespaciado), que `ui/formato-texto.js` convierte en nodos Lit seguros (texto escapado, sin `unsafeHTML`, sin inyección). Negrita para valores clave queda como extensión trivial del mismo formateador si hace falta.

## 5. Contenido (arco didáctico)

- [x] 01 Variables: subir el ataque de Pikachu.
- [x] 02 Tipo texto: El apodo (asignar texto entre comillas y unirlo con `+`).
- [x] 03 Tipo booleano: estado alterado (bandera `envenenado`; ese sí/no es el que decidirá si aplicar el antídoto, así prepara los condicionales).
- [x] 04 Constante vs variable: Subir de nivel (`let` + reasignación; una `const` no se reasigna).
- [x] 05 Operadores y expresiones: Danza Espada (multiplicación).
- [x] 06 Operadores aritméticos: el daño del golpe (resta `ataque - defensa`; estrena al rival antes de los condicionales).
- [x] **`A.1.1` ampliado.** Cubre ya los tipos básicos de datos (número, texto, booleano), la distinción constante/variable y operadores más allá de la multiplicación. Quedan **fuera como ejercicio** (conceptuales, van en la teoría de la memoria): "tipos de lenguajes" y "estructura de un programa".
- [x] 07 Condicional: la poción justa (dos casos).
- [x] 08 Condicional con rival: plantar cara a Team Rocket (comparación, dos casos).
- [ ] **Ampliar `A.1.2` — condicionales (hoy esquelético: 07 y 08 son el mismo molde, un `if` que actúa o no).** El alumno sale de los condicionales sin ver las tres ideas centrales del control de flujo: decidir entre alternativas, decidir entre varias y combinar condiciones. Añadir:
  - *`if`/`else` (dos ramas)*: "Curar o atacar", si está malherido cura, si no ataca; la decisión de dos caminos, que hoy no existe.
  - *`else if` / cadena de condiciones*: "Ventaja de tipo", Agua > Fuego > Planta > Agua fija el multiplicador de daño; la efectividad de tipos es el caso de cadena de condiciones más natural del universo Pokémon.
  - *Operadores lógicos (`&&`, `||`, `!`)*: "Plan de combate", atacar solo si ataque > defensa `&&` le queda vida (o `!` está debilitado); condiciones compuestas.
  - Quedan **fuera como ejercicio** (avanzado o redundante): `switch`, `do-while`, bucles anidados, `break`/`continue`. Las iterativas (`while` ✅, `for` planificado) y las estructuras de datos (arrays, anotado más abajo) ya están contempladas; esto cierra solo el hueco de los condicionales.
- [~] Bucles. El **`while`** está hecho (09 Sin tregua: golpear al rival hasta tumbarlo). El código del alumno corre en un **Web Worker con timeout** (`motor/worker.js` + `motor/ejecutor-worker.js`), así que un `while (true) {}` ya no congela la pestaña (el hilo principal mata el worker a los 2 s y muestra un mensaje de timeout). **Pendiente**: el `for` (complemento natural del `while`: doble patada, triple inmersión, huesomerang).
- [ ] Funciones.
- [x] Objetos / POO. **Alcance acotado a `A.2.1` parcial**: solo clases, objetos y constructor (el alumno define y construye su Pokémon). La encapsulación y ocultación (resto de `A.2.1`) y la herencia, interfaces y polimorfismo (`A.2.2`) quedan como **trabajo futuro** justificado en la memoria, fuera del alcance actual de la plataforma. Hecho como **dos ejercicios** (tema `objetos`): el 10 (literal de objeto: el alumno crea su Pokémon propiedad a propiedad) y el 11 (clase con constructor: fabrica DOS Pokémon con `new` desde el mismo molde, de especies distintas, y las dos cartas aliadas hacen visible que la clase es el molde y cada `new` un objeto). El motor ya estaba preparado (la instantánea completa stats con `normalizarPokemon` y descarta métodos antes del `postMessage`). Las dos decisiones de diseño quedaron así:
  - *Devolver el objeto creado al mundo*: acción `entrarEnCombate(miPokemon)` que registra al elegido en `mundo.variables` (la instantánea solo mira ahí; la mutación es visible porque se toma sobre el mismo mundo tras ejecutar) y narra «¡{mote}, yo te elijo!» en el registro de combate. El mundo arranca sin variables: la escena empieza vacía y el Pokémon aparece al ejecutar.
  - *La foto*: **sin campo `sprite` ni galería de URLs**. El alumno elige la **especie** de una lista curada de Pokémon reales (`ejercicios/especies.js`; `comprobar` la valida) y le pone un **mote** libre: la carta ya pinta el mote en grande con la especie debajo, y el sprite carga por nombre de especie desde PokéAPI con el mecanismo de siempre. Cero cambios en motor y carta, sin fotos rotas, y el ítem de derechos de imagen (transversal, 5.2) **no crece**: no hay fuentes nuevas.
- [ ] **Estructuras de datos (listas/arrays).** Cierra el saber `A.1.2`, que junta "estructuras de control... y estructuras de datos" y hoy solo está cubierto en su parte de control. Ejercicio natural: un **equipo de Pokémon** (lista) que se recorre con un bucle (buscar el de más ataque, contar los debilitados…); enlaza directamente con el `for`. **Diferido**: se incorpora más adelante, después del arco actual (bucles → funciones → POO).

## Transversal

- [ ] Justificar derechos de uso de los sprites de PokéAPI y del sprite del entrenador (Red, servido por Pokémon Showdown) (para la memoria, 5.2).
- [ ] Cambiar la paleta de colores.
- [~] **Accesibilidad (a11y)** como medida DUA central de atención a la diversidad: más factible y barata que la i18n, y **evaluable objetivamente** con Lighthouse (puntuación de accesibilidad como evidencia en la memoria). Se apoya en lo que ya había (`aria-current` en la barra, `role="status"` en el feedback, `aria-hidden` en marcas decorativas, sprites decorativos con `alt` vacío: el nombre ya es texto visible de la carta).
  - [x] **Foco visible** por teclado (`:focus-visible` de alto contraste) y **sin pérdida de foco** en las transiciones de pantalla: al entrar en un ejercicio o volver a la lista, el foco va al título (`tabindex="-1"`, con anillo de foco visible para que la transición se note), no al `body`. En prev/next y saltos de la barra el botón sigue montado, así que no se toca el foco.
  - [x] **Orden de lectura correcto**: en la pantalla de ejercicio la descripción (título + enunciado) va **primero en el DOM** y se coloca a la derecha con `order` (CSS). Así el lector de pantalla y el teclado reciben antes la consigna, y al tabular desde el título se entra en los controles del ejercicio en vez de salirse del contenido.
  - [x] **HTML semántico y *landmarks***: `<main>` en el centro del ejercicio, título como `<h1>`, barra lateral como única `<nav>` etiquetada, `aside` de descripción etiquetado. El estado "superado" se anuncia a lectores de pantalla con texto `.sr-only` (el ✔ es decorativo).
  - [x] **Anunciar el cambio de ejercicio en prev/next**: el título del ejercicio es una región `aria-live="polite"`, así el lector de pantalla anuncia el nuevo ejercicio sin mover el foco (que sigue sin tocarse a propósito).
  - [ ] **Auditoría con Lighthouse** y repaso manual con teclado/lector como cierre, con su captura/puntuación para la sección de evaluación de la memoria.
- [~] **Infraestructura de internacionalización (i18n)** como medida DUA de representación múltiple. **Cableado hecho** con **español como único idioma**: todo el texto visible está externalizado, así que añadir un idioma es añadir un catálogo (sin traducir aún; sin RTL). Lo construido:
  - [x] Store de idioma observable y persistido (`estado/idioma.js`, mismo patrón que `progreso`) + resolutor `t(clave, params)`, `tituloTema(saber)` y `textoEjercicio(id)` (`i18n/index.js`).
  - [x] *Chrome* de UI (botones, cabeceras, contador, avisos, aria-labels), la etiqueta de equipo rival de la carta (Team Rocket) y mensajes de error de `motor/errores.js` externalizados al catálogo (`i18n/es.js`); el motor devuelve `motivo` y la vista compone el mensaje.
  - [x] Contenido de ejercicios indexado por id e idioma (`titulo`, `concepto`, `enunciado`, `exito`, `pista`) y títulos de tema por código de saber.
  - **Límite deliberado**: el codebox (`codigoInicial`, código y comentarios) **se queda en español**, no se externaliza. La traducción cubre las consignas, no el código (el alumno sigue leyendo `pokemon.ataque`, `usarPocion()`). Por la misma razón, las **etiquetas de stats de la carta** (Vida, Ataque, Defensa) tampoco se traducen: nombran los datos que el alumno toca en el código, y traducirlas rompería la correspondencia carta ↔ código. Documentar así la medida en la memoria, sin venderla como localización total.
  - [x] Las vistas se repintan al cambiar el idioma: todos los componentes con texto visible (lista, barra, pantalla de ejercicio, carta) están suscritos al store de idioma (mismo patrón observable que el progreso).
  - [ ] Pendiente: traducir de verdad (añadir un segundo catálogo) y un selector de idioma. **Duda resuelta con el tutor (2026-07-02)**: la i18n es un *nice-to-have* que se contará como medida DUA en la atención a la diversidad de la propuesta pedagógica (5.1.6), sin necesidad de traducir ya. El segundo idioma se decidirá al implantarla, según la composición real del grupo. Contexto: la programación del IES Salduba cita las culturas marroquí, filipina y rusa; en el padrón de Marbella (2026, 36 % de extranjeros y 155 nacionalidades) la marroquí es la nacionalidad extranjera más numerosa, seguida de la británica, la ucraniana y la rusa. **Inglés** como opción por defecto (máxima cobertura: nativos británicos/estadounidenses, cooficial en Filipinas, lengua franca del alumnado ruso/ucraniano/nórdico y primera lengua extranjera que ya cursa todo el alumnado); **francés** como alternativa seria si el grupo concentra alumnado marroquí (lengua vehicular de la escolarización en Marruecos).

## Deuda técnica y notas de arquitectura

Puntos menores detectados en la revisión de arquitectura (ninguno bloquea; ordenados por valor). No son bugs, son cosas a contemplar cuando el proyecto crezca.

- [x] **Tests del motor.** `ejecutarEjercicio` y `traducirError` cubiertos con Vitest (`motor/*.test.js`, 15 tests): ejecución y mutación del mundo, modo estricto, discriminación entre casos, detección de huecos `____` y validación de un ejercicio real. `npm test`.
- [x] **Orden de las cartas atado al orden de claves.** `instantaneaCartas` ordena los aliados antes que los rivales (`sort` por `rival`), así el orden de pintado (y el separador "VS") es explícito y no depende del orden de inserción de `variables`.
- [x] **Lista de stats duplicada y hardcodeada.** Los stats simples viven en `STATS_SIMPLES` en `carta-pokemon` (clave + etiqueta; la etiqueta va fija en español a propósito porque nombra el dato que el alumno ve en el código, ver el límite deliberado de i18n); la vida sigue aparte (lleva barra). `render` los mapea y `destellar` usa `STATS_DESTELLABLES`. Añadir un stat numérico es una sola entrada.
- [x] **Persistir el ejercicio actual**: `progreso` guarda el id del último ejercicio abierto (`ultimo`) y `app-root` lo reabre al recargar; se olvida al volver a la lista. Si el id ya no existe, arranca en la lista.
- [ ] **i18n de los errores en el Web Worker.** El worker (`motor/worker.js`) traduce los errores con su propio estado de idioma, y como no tiene `localStorage` cae a `'es'`. Hoy es inocuo (solo existe `'es'`), pero con un segundo idioma real los mensajes de error saldrían en español aunque la UI esté en otro idioma. Solución: que el worker devuelva la clave del error (`{ clave, params }`) y la vista la resuelva con `t()` en el hilo principal. Atado al segundo idioma (*nice-to-have* confirmado por el tutor, sin fecha).
- **Marca ✔ duplicada (descartado)**: el render de la marca de superado se repite en `pantalla-lista` y `barra-lateral`, pero lo único común es el carácter y `estaSuperado(id)`; el marcado y las clases (`tarjeta-marca`/`barra-marca`) difieren por contexto. Extraer un helper no compensa y acoplaría dos estilos hoy independientes. Se deja a propósito.
