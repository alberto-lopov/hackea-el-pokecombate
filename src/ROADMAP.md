# Roadmap del PoC

Seguimiento ligero de lo construido y lo pendiente en la plataforma de ejercicios. Marca: `[x]` hecho · `[~]` en curso · `[ ]` pendiente.

Orden de ataque (de más a menos crítico/irreversible): arquitectura base → cartas → pantallas/sidebar → diseño didáctico → contenido.

## 1. Arquitectura base (Lit)

- [x] Capas separadas: `dominio` (modelo puro), `motor` (ejecución/errores/sprites), `ejercicios` (datos declarativos), `ui` (componentes), `estado` (persistencia).
- [x] Migración a **Lit**: `app-root`, `pantalla-ejercicio`, `editor-codigo` (aloja CodeMirror de forma estable). Light DOM para reutilizar `estilos.css`.
- [x] Extraer la persistencia a `estado/progreso.js` (fuera de `main.js`).
- [x] API de ejercicio "mundo" (`variables` + `acciones` + `casos`).
- [x] Contrato/forma explícita del objeto ejercicio: documentado en `CLAUDE.md` (forma de los campos, `crearMundo`, `casos`, cómo añadir un ejercicio).

## 2. Visualización de combate (cartas)

- [x] Componente `carta-pokemon`: sprite + nombre + tipo + stats (PS, ataque, defensa) con barras. Los stats son **reactivos**: reflejan los cambios que produce el código del alumno.
- [x] El código se ejecuta sobre un "mundo de muestra" (`ejecutarEnMundo` en `motor/ejecutar.js`) para que la carta muestre el estado resultante, aunque la validación no se supere.
- [x] Sprite del Pokémon vía PokéAPI con caché en memoria (la carta carga el suyo desde el nombre).
- [x] Animaciones CSS de acierto y fallo (ahora sobre la carta).
- [x] Soportar varios Pokémon en escena: el render pinta una carta por Pokémon del mundo, con separador VS, y el rival (Team Rocket) se distingue con borde rojizo y etiqueta. Estrenado en el ejercicio 04.
- [x] Resaltar el stat concreto que cambia (flash al variar un número), como refuerzo visual.

## 3. Navegación y pantallas

- [x] Anterior / siguiente con botones y contador de superados.
- [x] Persistencia de superados y del último código por ejercicio en `localStorage`.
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
- [ ] **Enunciado con formato (no texto plano).** Hoy el `enunciado` se pinta como texto plano en `pantalla-ejercicio`, así que nombres de variables, fragmentos de código (`usarPocion()`, `vida < 20`) y valores numéricos se confunden con la prosa. Permitir resaltarlos: como mínimo código en monoespaciado (estilo `código`); valorar negrita para valores clave. Decidir el mecanismo (campo estructurado, marcas tipo Markdown ligero, o trozos `html` en el ejercicio) sin abrir la puerta a inyección de HTML arbitrario.

## 5. Contenido (arco didáctico)

- [x] 01 Variables: subir el ataque de Pikachu.
- [x] 02 Variables + operadores: Danza Espada.
- [x] 03 Condicional: la poción justa (dos casos).
- [x] 04 Condicional con rival: plantar cara a Team Rocket (comparación, dos casos).
- [ ] Bucles. **Prerrequisito**: hoy el código del alumno corre con `new Function` en el hilo principal, así que un `while (true) {}` congela la pestaña sin recuperación. Antes de introducir bucles, ejecutar el código en un **Web Worker** con timeout (o, como mínimo, una salvaguarda que aborte la ejecución). Condiciona el diseño de `motor/ejecutar.js`.
- [ ] Funciones.
- [ ] Objetos / POO.

## Transversal

- [ ] Justificar derechos de uso de los sprites de PokéAPI (para la memoria, 5.2).
- [ ] Feedback en tiempo real mientras se escribe.
- [ ] Cambiar la paleta de colores.
- [~] **Accesibilidad (a11y)** como medida DUA central de atención a la diversidad: más factible y barata que la i18n, y **evaluable objetivamente** con Lighthouse (puntuación de accesibilidad como evidencia en la memoria). Se apoya en lo que ya había (`aria-current` en la barra, `role="status"` en el feedback, `aria-hidden` en marcas decorativas, `alt` en los sprites).
  - [x] **Foco visible** por teclado (`:focus-visible` de alto contraste) y **sin pérdida de foco** en las transiciones de pantalla: al entrar en un ejercicio o volver a la lista, el foco va al título (`tabindex="-1"`, con anillo de foco visible para que la transición se note), no al `body`. En prev/next y saltos de la barra el botón sigue montado, así que no se toca el foco.
  - [x] **Orden de lectura correcto**: en la pantalla de ejercicio la descripción (título + enunciado) va **primero en el DOM** y se coloca a la derecha con `order` (CSS). Así el lector de pantalla y el teclado reciben antes la consigna, y al tabular desde el título se entra en los controles del ejercicio en vez de salirse del contenido.
  - [x] **HTML semántico y *landmarks***: `<main>` en el centro del ejercicio, título como `<h1>`, barra lateral como única `<nav>` etiquetada, `aside` de descripción etiquetado. El estado "superado" se anuncia a lectores de pantalla con texto `.sr-only` (el ✔ es decorativo).
  - [ ] **Auditoría con Lighthouse** y repaso manual con teclado/lector como cierre, con su captura/puntuación para la sección de evaluación de la memoria. Posible mejora pendiente: anunciar el cambio de ejercicio en prev/next con una región `aria-live` (hoy no se mueve el foco a propósito).
- [ ] **Infraestructura de internacionalización (i18n)** — *aparcado*. El coste (refactor del modelo de ejercicio + extracción de todo el texto visible) parece alto frente al beneficio real, así que queda como **candidato a duda para el tutor** (próxima carta): plantearle si merece la pena antes de invertir. Si se retoma, sería como medida DUA de representación múltiple (atención a la diversidad), con el alcance ya decidido: montar el cableado con **español como único idioma de momento**, pero externalizando ya **todo** el texto visible para que añadir un idioma sea añadir un catálogo (sin traducir aún; sin RTL). Piezas:
  - Store de idioma observable + función `t(clave)` que repinta al cambiar (mismo patrón que `progreso`); el idioma elegido se persiste.
  - Externalizar el *chrome* de UI (botones, cabeceras, contador `superado/superados`…) y los mensajes de error en clave Pokémon de `motor/errores.js`.
  - Contenido de ejercicios indexado por idioma: `titulo`, `concepto`, `enunciado`, `exito`, `pista` y los títulos de tema dejan de ser un string suelto.
  - **Comentarios del codebox traducibles**: los comentarios de `codigoInicial` se localizan, pero el código en sí (huecos `____`, identificadores en español, líneas de propiedad prerrellenadas) es **idéntico entre idiomas**. Hay que elegir un mecanismo que no duplique ni deje derivar el código por idioma (p. ej. plantilla con los comentarios como claves, no un `codigoInicial` entero por idioma).
  - Diseñarlo **junto con** el "Enunciado con formato" (sección 4): ambos reestructuran el mismo campo `enunciado`, así que el modelo debe soportar a la vez idioma y formato y no rehacerse dos veces.
  - Límite honesto a documentar en la memoria: la traducción cubre las consignas, no el código (el alumno sigue leyendo `pokemon.ataque`, `usarPocion()`); justificar la medida como DUA sin venderla como localización total.

## Deuda técnica y notas de arquitectura

Puntos menores detectados en la revisión de arquitectura (ninguno bloquea; ordenados por valor). No son bugs, son cosas a contemplar cuando el proyecto crezca.

- [x] **Tests del motor.** `ejecutarEjercicio` y `traducirError` cubiertos con Vitest (`motor/*.test.js`, 15 tests): ejecución y mutación del mundo, modo estricto, discriminación entre casos, detección de huecos `____` y validación de un ejercicio real. `npm test`.
- [x] **Orden de las cartas atado al orden de claves.** `instantaneaCartas` ordena los aliados antes que los rivales (`sort` por `rival`), así el orden de pintado (y el separador "VS") es explícito y no depende del orden de inserción de `variables`.
- [x] **Lista de stats duplicada y hardcodeada.** Los stats simples viven en `STATS_SIMPLES` en `carta-pokemon`; PS sigue aparte (lleva barra). `render` los mapea y `destellar` usa `STATS_DESTELLABLES`. Añadir un stat numérico es una sola entrada.
- [x] **Persistir el ejercicio actual**: `progreso` guarda el id del último ejercicio abierto (`ultimo`) y `app-root` lo reabre al recargar; se olvida al volver a la lista. Si el id ya no existe, arranca en la lista.
- **Marca ✔ duplicada (descartado)**: el render de la marca de superado se repite en `pantalla-lista` y `barra-lateral`, pero lo único común es el carácter y `estaSuperado(id)`; el marcado y las clases (`tarjeta-marca`/`barra-marca`) difieren por contexto. Extraer un helper no compensa y acoplaría dos estilos hoy independientes. Se deja a propósito.
