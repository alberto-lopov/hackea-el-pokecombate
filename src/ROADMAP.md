# Roadmap del PoC

Seguimiento ligero de lo construido y lo pendiente en la plataforma de ejercicios. Marca: `[x]` hecho · `[~]` en curso · `[ ]` pendiente.

## Arquitectura

- [x] Capas separadas: `dominio` (modelo puro), `motor` (ejecución/errores/sprites), `ejercicios` (datos declarativos), `ui` (DOM), `main` (orquestador).
- [x] Dirección de dependencias sana: `ui` no conoce negocio; `ejercicios` son objetos de datos; `main` es el único que cablea todo.
- [x] API de ejercicio "mundo" (`variables` + `acciones` + `casos`). Decisión 1, RESUELTA.
- [ ] Separar el estado persistente (`localStorage`) en su propio módulo, fuera de `main.js`.
- [ ] Definir un contrato/forma explícita del objeto ejercicio (validación o doc) para que añadir ejercicios sea a prueba de errores.

## Motor de ejecución

- [x] Ejecución con `new Function` en modo estricto e inyección del mundo por parámetros.
- [x] Casos de prueba múltiples por ejercicio (el condicional discrimina dos escenarios).
- [x] Traducción de errores JS a "clave Pokémon" (capa fina en `motor/errores.js`).
- [ ] Feedback en tiempo real mientras se escribe. Decisión 7, parcial.

## Ejercicios

- [x] 01 Variables: subir el ataque de Pikachu.
- [x] 02 Variables + operadores: Danza Espada.
- [x] 03 Condicional: la poción justa (dos casos).
- [ ] Bucles.
- [ ] Funciones.
- [ ] Objetos.

## Combate (UI)

- [x] Sprite del Pokémon vía PokéAPI con caché en memoria.
- [x] Animaciones CSS de acierto y fallo.
- [ ] Escenario de combate estilo Pokémon Showdown: combatir contra un Pokémon del Team Rocket; victoria = derrotarlo, fallo = que derroten al nuestro. Sustituye la animación simple actual.

## Navegación y progreso

- [x] Anterior / siguiente con botones y contador de superados.
- [x] Persistencia de superados y del último código por ejercicio en `localStorage`.
- [ ] Menú/nav vertical de ejercicios con los superados marcados. Decisión 5, parcial.

## Pendientes transversales

- [ ] Justificar derechos de uso de los sprites de PokéAPI (para la memoria, 5.2). Decisión 6, parcial.
