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

## Deuda técnica y notas de arquitectura

Puntos menores detectados en la revisión de arquitectura (ninguno bloquea; ordenados por valor). No son bugs, son cosas a contemplar cuando el proyecto crezca.

- [x] **Tests del motor.** `ejecutarEjercicio` y `traducirError` cubiertos con Vitest (`motor/*.test.js`, 15 tests): ejecución y mutación del mundo, modo estricto, discriminación entre casos, detección de huecos `____` y validación de un ejercicio real. `npm test`.
- [x] **Orden de las cartas atado al orden de claves.** `instantaneaCartas` ordena los aliados antes que los rivales (`sort` por `rival`), así el orden de pintado (y el separador "VS") es explícito y no depende del orden de inserción de `variables`.
- [x] **Lista de stats duplicada y hardcodeada.** Los stats simples viven en `STATS_SIMPLES` en `carta-pokemon`; PS sigue aparte (lleva barra). `render` los mapea y `destellar` usa `STATS_DESTELLABLES`. Añadir un stat numérico es una sola entrada.
- [x] **Persistir el ejercicio actual**: `progreso` guarda el id del último ejercicio abierto (`ultimo`) y `app-root` lo reabre al recargar; se olvida al volver a la lista. Si el id ya no existe, arranca en la lista.
- **Marca ✔ duplicada (descartado)**: el render de la marca de superado se repite en `pantalla-lista` y `barra-lateral`, pero lo único común es el carácter y `estaSuperado(id)`; el marcado y las clases (`tarjeta-marca`/`barra-marca`) difieren por contexto. Extraer un helper no compensa y acoplaría dos estilos hoy independientes. Se deja a propósito.
