// Catálogo de inglés: misma forma exacta que es.js (ver allí la descripción de
// las secciones); el test de paridad de index.test.js vigila que ninguna clave
// se quede atrás. Criterios de traducción: los identificadores, valores y
// comentarios del código NO se traducen (el alumno programa en español por
// diseño: `usarPocion()`, `vida < 20`, `"Planta"` se citan tal cual, y donde
// hace falta se glosa el significado); la narrativa Pokémon usa las frases
// canónicas inglesas del juego ("It's super effective!", "fainted",
// "I choose you!").
export default {
  interfaz: {
    tituloApp: 'Pokémon · Learn to Program',
    idioma: {
      selector: 'Interface language',
    },
    superadoSingular: 'cleared',
    superadoPlural: 'cleared',
    superadoSr: ' (cleared)',
    lista: {
      titulo: 'Hack the Battle',
      contador: '{superados} of {total} {plural}',
      reiniciar: 'Reset my progress',
      exportar: 'Export results',
      corregir: 'Teacher mode: grade submissions',
      confirmReinicio:
        'Are you sure you want to reset your progress? Cleared exercises and any saved code will be erased.',
    },
    correccion: {
      titulo: 'Grading submissions',
      volver: '← Back',
      intro:
        'Load one or more results files (JSON) exported by your students. Each solution is re-run here against the test cases of its exercise, so the verdict does not depend on what the file declares.',
      cargar: 'Load results files…',
      procesando: 'Verifying solutions…',
      sinEntregas: 'No submissions loaded yet.',
      ficheroInvalido: 'This file could not be read as valid results.',
      fecha: 'Exported on {fecha}',
      declarado: 'declares {superados} of {total} cleared',
      resumen: '{validos} of {total} solutions verified',
      recuentoInflado:
        '⚠ It declares {superados} cleared but the file only holds {presentes} solutions: the tally was edited by hand.',
      noEntregados: '{n} not submitted',
      desconocidos: '{n} from exercises that no longer exist',
      noVerificables: '{n} not verified due to a platform failure',
      estadoValido: 'Verified',
      estadoInvalido: 'Fails its test cases',
      estadoNoVerificable: 'Could not be verified',
      verCodigo: 'View code',
    },
    barra: {
      aria: 'Exercises',
      volver: '← All exercises',
    },
    editor: {
      aria: 'Code editor',
    },
    ejercicio: {
      anterior: '← Previous',
      siguiente: 'Next →',
      contador: 'Exercise {actual} of {total} · {superados} {plural}',
      ejecutar: 'Run',
      ejecutando: 'Running…',
      reiniciarCodigo: '↺ Reset code',
      confirmReinicioCodigo:
        'Go back to the initial code? What you wrote will be erased and this exercise will no longer count as cleared.',
      versus: 'VS',
      exitoGenerico: 'Well done!',
      pistaGenerica: 'Not correct yet. Try again.',
      ariaDescripcion: 'Exercise description',
      ariaNavegacion: 'Exercise navigation',
    },
    // Solo la narrativa de la carta se traduce. Las etiquetas de stats (Vida,
    // Ataque, Defensa) NO están aquí a propósito: nombran los datos que el
    // alumno maneja en el código, que no se traduce (ver carta-pokemon.js).
    carta: {
      equipo: 'Team Rocket',
      debilitado: 'Fainted',
      imagenRota: 'The image could not be loaded: try another URL in sprite.',
    },
    entrenador: {
      titulo: 'Trainer',
      vacio: 'Run your code: your actions will be logged here.',
    },
  },
  registro: {
    pocion: 'You used a Potion: {nombre} recovered all of its HP.',
    golpe: '{atacante} hits {defensor} and deals {dano} damage.',
    golpeEficaz: "It's super effective! {atacante} hits {defensor} and deals {dano} damage.",
    golpePocoEficaz: "It's not very effective… {atacante} hits {defensor} and deals {dano} damage.",
    golpeDebilita: '{atacante} hits {defensor}: {defensor} fainted!',
    patada: '{atacante} kicks {defensor} and deals {dano} damage.',
    zarpazo: '{atacante} scratches {defensor} and deals {dano} damage.',
    recuento: 'Fainted Pokémon in the team: {cantidad}.',
    curacion: '{nombre} recovered all of its HP.',
    saco: '{nombre} pounds the punching bag: its attack rises to {ataque}.',
    meditar: '{nombre} meditates: its defense rises to {defensa}.',
    presentacion: 'Go, {ficha}!',
    eleccion: '{nombre}, I choose you!',
  },
  errores: {
    sintaxis:
      "Your command isn't written properly and the Pokémon can't understand it. Check the parentheses, the quotes and the symbols.",
    hueco: 'You left a blank ____ unfilled. Replace it with what is missing.',
    noDefinido: 'Nothing called "{nombre}" exists in this battle. Did you spell it right?',
    noFuncion: '"{nombre}" is not an action you can use in this battle.',
    propiedad: 'You tried to touch something the Pokémon does not have. Check the property name.',
    timeout: 'Your code is taking too long to run. Maybe a loop that never ends?',
    interno: 'Something went wrong on the inside. Please try again.',
    // El genérico incluye el mensaje crudo del navegador citado como detalle
    // técnico: ocultarlo dejaría al alumno sin nada que enseñar al profesor
    // cuando falla algo que el clasificador no reconoce.
    generico: 'Something unexpected failed in the battle. Technical message: "{mensaje}"',
  },
  temas: {
    variables: 'Variables, types and operators',
    condicionales: 'Conditionals',
    bucles: 'Loops',
    'estructuras-datos': 'Data structures',
    funciones: 'Functions',
    objetos: 'Object orientation',
  },
  ejercicios: {
    '01-variables-ataque': {
      concepto: 'Variables',
      titulo: 'Pikachu’s Attack',
      enunciado:
        'Pikachu is about to enter battle, but its attack is too low. Declare a variable with the value `100`; the code is already set up to use it and raise its attack.',
      exito: 'Great! Pikachu’s attack is now 100. It is ready to fight.',
      pista: 'Instead of ____ write the number 100.',
    },
    '02-variables-apodo': {
      concepto: 'Data types: text',
      titulo: 'The Nickname',
      enunciado:
        'Before the battle, give Pikachu a nickname. A nickname is a piece of text: it goes between quotes. Write it in `apodo` (it will show as its name on the card) and then join it with its move to form its battle cry (it will appear in a bubble under the sprite). With `+`, texts are chained one after another, not added up.',
      exito: 'That’s its battle cry! Pikachu shows off its nickname, and you built it by joining texts with `+`.',
      pista: 'A text goes between quotes: `"Rayo"`. For the cry, chain with `+`: `apodo + " usa " + movimiento`.',
    },
    '03-variables-estado': {
      concepto: 'Data types: boolean',
      titulo: 'Status Condition',
      enunciado:
        'A poison attack hits Bulbasaur and it becomes poisoned. To heal it you will need to know whether to use the antidote or not, and that is a yes or a no: exactly what a boolean value stores, which can only be `true` or `false`. Set its `envenenado` (poisoned) status to the right boolean; that piece of data will later decide whether the antidote must be applied.',
      exito: 'Noted! Bulbasaur is poisoned. With that yes/no stored, the game can now decide whether to use the antidote.',
      pista: 'It is poisoned, so the value is `true`.',
    },
    '04-variables-subir-nivel': {
      concepto: 'Constants and variables',
      titulo: 'Leveling Up',
      enunciado:
        'Pikachu gains experience and levels up. Its level starts at `5` and is going to change, which is why it is declared with `let` and not with `const`: a constant cannot be reassigned, but a `let` variable can. Raise it one level by reassigning `nivel` (level) so it holds `6`.',
      exito: 'Pikachu reaches level 6! With `let` you can reassign the variable; with `const` you cannot.',
      pista: 'Reassign the variable by adding one: `nivel = nivel + 1`.',
    },
    '05-variables-danza-espada': {
      concepto: 'Operators and expressions',
      titulo: 'Swords Dance',
      enunciado:
        'Scyther uses Swords Dance and doubles its attack. Its current attack is `50`: write an expression that computes twice that.',
      exito: 'Incredible! Scyther has doubled its attack up to 100.',
      pista: 'Multiply the current value: ataque * 2.',
    },
    '06-variables-dano': {
      concepto: 'Arithmetic operators',
      titulo: 'The Damage of a Hit',
      enunciado:
        'Pikachu attacks a Team Rocket Meowth (`pokemonEnemigo`). The damage of its hit is its `ataque` (attack) minus the rival’s `defensa` (defense): the more defense, the less damage. Beyond multiplying, you also have `+`, `-` and `/` to compute with. Write the damage expression; the code already subtracts it from the rival’s HP.',
      exito: 'Direct hit! You computed the damage by subtracting the defense from the attack.',
      pista: 'Subtract the defense from the attack: `ataque - defensa`.',
    },
    '07-condicional-pocion': {
      concepto: 'Conditionals',
      titulo: 'The Right Potion',
      enunciado:
        'You must heal Charmander only if it is badly hurt. The code already reads its current HP; if it is lower than `20`, use a potion with `usarPocion()`. Otherwise, do nothing. Complete the condition.',
      exito: 'Well thought! Charmander only spends the potion when it truly needs it.',
      pista: 'The condition is: vida < 20.',
    },
    '08-condicional-rival': {
      concepto: 'Conditionals',
      titulo: 'Standing Up to Team Rocket',
      enunciado:
        'A Team Rocket Meowth (`pokemonEnemigo`) blocks your way. The code already reads your `ataque` and its `defensa`; hit it only if your attack beats its defense. Complete the condition.',
      exito: 'Take that! You knocked out Team Rocket’s Meowth.',
      pista: 'The condition is: ataque > defensa.',
    },
    '09-condicional-curar-atacar': {
      concepto: 'Conditionals: if/else',
      titulo: 'Heal or Attack',
      enunciado:
        'Bulbasaur stands up to a Team Rocket Meowth and there are two paths to choose from: if it is badly hurt (its `vida` is lower than `40`), heal it with `usarPocion()`; otherwise, attack with `atacar()`. With `if`/`else` your code always picks exactly one of the two branches. Complete the condition and place each action in its branch.',
      exito: 'Good call! Your code picks the right branch in every battle: it heals when needed and attacks when not.',
      pista: 'The condition is `vida < 40`. `usarPocion();` goes in the `if` branch and `atacar();` in the `else` branch.',
    },
    '10-condicional-ventaja-tipo': {
      concepto: 'Conditionals: else if chain',
      titulo: 'Type Advantage',
      enunciado:
        'In Pokémon, damage depends on type: Squirtle’s Water is super effective against Fire (double damage), not very effective against Grass (half) and normal against the rest. An `if` / `else if` / `else` chain tests the conditions in order and runs only the first one that holds. The code already reads the rival’s `tipo` (type) and solves the Fire case: complete the comparison with `"Planta"` (Grass; texts are compared with `===`) and the missing multipliers.',
      exito: 'You master the type chart! The chain picks the right multiplier for every rival.',
      pista: 'The missing branch is `tipo === "Planta"` with multiplier `0.5`; the `else` holds the `1` for every other type.',
    },
    '11-condicional-plan-combate': {
      concepto: 'Logical operators',
      titulo: 'Battle Plan',
      enunciado:
        'Draw up the plan: Pikachu must hit with `golpear()` only if its `ataque` beats the rival’s `defensa` and it still has `vida` (HP) left (greater than `0`): a fainted Pokémon cannot fight. The `&&` (AND) operator joins two conditions and is only true when both hold; its siblings are `||` (OR, one is enough) and `!` (NOT, which negates). Complete the compound condition.',
      exito: 'Perfect plan! Pikachu only attacks when it can win the exchange: both conditions hold at once.',
      pista: 'Join the two comparisons with `&&`: `ataque > defensa && vida > 0`.',
    },
    '12-bucle-while': {
      concepto: 'Loops',
      titulo: 'Relentless',
      enunciado:
        'The Team Rocket Meowth (`pokemonEnemigo`) can take several hits. Pikachu must hit it with `golpear()` again and again until it goes down. Complete the `while` condition: the loop must repeat while the rival’s HP is greater than `0`.',
      exito: 'Relentless! Pikachu kept hitting until the Meowth went down.',
      pista: 'The condition is: pokemonEnemigo.vida > 0. The loop repeats while the rival has HP left, and every hit lowers it.',
    },
    '13-bucle-for-doble-patada': {
      concepto: 'For loop',
      titulo: 'Double Kick',
      enunciado:
        'Hitmonlee uses Double Kick: two kicks, not one more. When you know in advance how many times to repeat something, the `for` loop is your move: a counter that starts at `1`, a condition that decides whether another round is due and a step that makes it grow. Complete the limit in the condition so `patear()` runs exactly `2` times.',
      exito: 'Double impact! The for repeated the kick exactly twice.',
      pista: 'The counter starts at 1 and must go on while `patada <= 2`: the limit is `2`.',
    },
    '14-bucle-for-golpes-furia': {
      concepto: 'For loop with a variable limit',
      titulo: 'Fury Swipes',
      enunciado:
        'Fury Swipes hits between 2 and 5 times, and each use sets how many. The code already reads `veces` (times) from the move; complete the `for` condition so `golpear()` repeats exactly that many times. Careful: writing the hits by hand will not do, because the number changes every battle.',
      exito: 'Frantic attack! The for delivered exactly the hits the move called for, be it 2 or 5.',
      pista: 'The condition compares the counter with the data: `golpe <= veces`.',
    },
    '15-equipo-recuento': {
      concepto: 'Lists: loop traversal',
      titulo: 'The Post-Battle Count',
      enunciado:
        'Your `equipo` (team) is a list: an ordered collection of Pokémon where `equipo[0]` is the first one and `equipo.length` tells how many there are. After the battle, walk it with a `for` and count how many members have fainted (their `vida` equals `0`; equality is checked with `===`); the code already reports the total with `informar(...)`. Complete the condition and the counter’s increase.',
      exito: 'Correct count! You walked the whole list and counted only those meeting the condition.',
      pista: 'The condition is `equipo[i].vida === 0` and the counter grows with `debilitados + 1`.',
    },
    '16-equipo-mas-fuerte': {
      concepto: 'Lists: finding the maximum',
      titulo: 'The Strongest in the Team',
      enunciado:
        'Pick the Pokémon with the highest `ataque` in the `equipo` to open the next battle. The classic trick: keep a candidate (starting with the first one, `equipo[0]`) and walk the rest of the list; every time one beats it, the handover: it becomes the new candidate. Complete the comparison and the handover; `elegir(...)` already sends the winner into battle.',
      exito: 'Good eye! You walked the list and the final candidate is the one with the highest attack, wherever it was.',
      pista: 'Compare `equipo[i].ataque > masFuerte.ataque` and, if it holds, the handover is `masFuerte = equipo[i]`.',
    },
    '17-equipo-centro-pokemon': {
      concepto: 'Lists: the forEach method',
      titulo: 'The Pokémon Center',
      enunciado:
        'Lists come with their own traversals: `forEach` runs a function once per member, with no counter or condition to write. The arrow function `(miembro) => { … }` receives in `miembro` (member) each Pokémon of the `equipo`, one per round. Fill in the body to heal each one with `curar(miembro)`: the Pokémon Center nurse does the rest.',
      exito: 'Full team, good as new! forEach visited every member, however many there were.',
      pista: 'The body holds `curar(miembro);`: forEach already repeats it for each Pokémon.',
    },
    '18-equipo-fichas': {
      concepto: 'Lists: the map method',
      titulo: 'The Team Roster',
      enunciado:
        'Time to introduce the team. `map` walks the list and builds a new list of the same size: for each member it keeps whatever the arrow function returns. Build each Pokémon’s tag by joining texts, as in “The Nickname”: its `nombre`, a space and its `tipo` between parentheses, for example `"Pikachu (Eléctrico)"`. `presentar(...)` will announce the resulting list.',
      exito: 'Star presentation! map turned the list of Pokémon into a list of tags, one per member.',
      pista: 'Return `miembro.nombre + " (" + miembro.tipo + ")"`: the tag’s space and parentheses are text between quotes.',
    },
    '19-funcion-entrenamiento': {
      concepto: 'Functions: define and call',
      titulo: 'The Training Routine',
      enunciado:
        'A function groups several steps under one name, so you write them once and repeat them with a single call. Machop trains the same routine every day: pounding the bag (raises its `ataque`) and meditating (raises its `defensa`). Write the body of the `entrenar()` function with those two actions, `machacarSaco()` and `meditar()`; the code already calls it once per day of the plan.',
      exito: 'Training complete! You wrote the routine once and the function repeated it every day.',
      pista: 'The body holds the two calls: `machacarSaco();` and `meditar();`.',
    },
    '20-funcion-botiquin': {
      concepto: 'Functions: parameters',
      titulo: 'The Team’s First-Aid Kit',
      enunciado:
        'A parameter makes the same function work for any Pokémon: whichever arrives on each call is named `pokemon` inside `atender`, whoever it is. Complete the function to give a potion, `darPocion(pokemon)`, only to those who need it: the ones whose `vida` is below `30`. The code already reviews the `equipo` calling `atender` with each member.',
      exito: 'First-aid kit well managed! The same function decided for each member: a potion for the badly hurt and, for the healthy ones, none wasted.',
      pista: 'The condition is `pokemon.vida < 30`, and inside goes `darPocion(pokemon);`.',
    },
    '21-funcion-dano': {
      concepto: 'Functions: return value',
      titulo: 'The Damage Formula',
      enunciado:
        'A function can also compute a result and hand it back with `return` to whoever called it. Bring back the formula from “The Damage of a Hit”: the attacker’s `ataque` minus the defender’s `defensa`. Make `calcularDano` return it using its two parameters; the code already uses it twice, once against each Team Rocket rival.',
      exito: 'Double hit! The same formula, written once, computed the right damage against each rival.',
      pista: 'Return `atacante.ataque - defensor.defensa`: the parameters are the Pokémon of each call.',
    },
    '22-objeto-pokemon': {
      concepto: 'Objects',
      titulo: 'I Choose You!',
      enunciado:
        'So far you have used the Pokémon we gave you; today you invent your own from scratch. An object groups in properties all the data of one same thing. Fill in its own: its `nombre` (name), its `tipo` (type), its `ataque` (attack) and, in `sprite`, the URL of an image from the internet (right-click an image and copy its address). At the end, `entrarEnCombate(miPokemon)` makes it appear in the scene; if the image does not load, the card will warn you so you can try another URL.',
      exito: 'There is your Pokémon, with its card and its picture! An object keeps together all the data of one same thing.',
      pista: 'Texts go between quotes: `nombre: "Dracofuego"`, `sprite: "https://…"` (an address starting with http). The attack is a number: `ataque: 70`.',
    },
    '23-clase-pokemon': {
      concepto: 'Classes and constructors',
      titulo: 'The Pokémon Factory',
      enunciado:
        'A class is the mold for building objects: its `constructor` receives the data and stores it in the object with `this`. Complete the constructor so it also stores the `ataque` and the `sprite`, and build with `new` two invented Pokémon with different names, each with the URL of its own image. Both will enter battle.',
      exito: 'Two Pokémon out of the same mold! Each `new` builds a different object with its own data.',
      pista: 'In the constructor: `this.ataque = ataque;` and `this.sprite = sprite;`. Then build: `new Pokemon("Dracofuego", "Fuego", 70, "https://…")`.',
    },
  },
};
