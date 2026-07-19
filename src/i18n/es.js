// Catálogo de español: todo el texto visible de la aplicación en un único
// fichero. Añadir un idioma es añadir un fichero hermano (p. ej. en.js) con la
// misma forma y registrarlo en index.js. Las secciones son:
//   interfaz  → chrome de las vistas (botones, cabeceras, avisos, aria-labels).
//   errores   → mensajes del motor en clave Pokémon (ver motor/errores.js).
//   registro  → entradas del registro de combate (carta del entrenador).
//   temas     → títulos de los temas didácticos por su identificador (ver indice.js).
//   ejercicios→ texto de cada ejercicio por id (titulo, concepto, enunciado…).
// Los códigos de saber (PRYC.2.A.x) y los identificadores del código no se
// traducen: son contenido técnico, no consigna.
export default {
  interfaz: {
    tituloApp: 'Pokémon · Aprende a programar',
    idioma: {
      selector: 'Idioma de la interfaz',
    },
    superadoSingular: 'superado',
    superadoPlural: 'superados',
    superadoSr: ' (superado)',
    lista: {
      titulo: 'Hackea el combate',
      contador: '{superados} de {total} {plural}',
      reiniciar: 'Reiniciar mi progreso',
      exportar: 'Exportar resultados',
      corregir: 'Modo profesor: corregir entregas',
      confirmReinicio:
        '¿Seguro que quieres reiniciar tu progreso? Se borrarán los ejercicios superados y el código que hayas guardado.',
    },
    correccion: {
      titulo: 'Corrección de entregas',
      volver: '← Volver',
      intro:
        'Carga uno o varios ficheros de resultados (JSON) exportados por el alumnado. Cada solución se vuelve a ejecutar aquí contra los casos de su ejercicio, así que el veredicto no depende de lo que declare el fichero.',
      cargar: 'Cargar ficheros de resultados…',
      procesando: 'Verificando soluciones…',
      sinEntregas: 'Aún no has cargado ninguna entrega.',
      ficheroInvalido: 'No se ha podido leer este fichero como resultados válidos.',
      fecha: 'Exportado el {fecha}',
      declarado: 'declara {superados} de {total} superados',
      resumen: '{validos} de {total} soluciones verificadas',
      recuentoInflado:
        '⚠ Declara {superados} superados pero el fichero solo trae {presentes} soluciones: recuento editado a mano.',
      noEntregados: '{n} sin entregar',
      desconocidos: '{n} de ejercicios que ya no existen',
      noVerificables: '{n} sin verificar por un fallo de la plataforma',
      estadoValido: 'Verificada',
      estadoInvalido: 'No supera los casos',
      estadoNoVerificable: 'No verificable',
      verCodigo: 'Ver código',
    },
    barra: {
      aria: 'Ejercicios',
      volver: '← Todos los ejercicios',
    },
    editor: {
      aria: 'Editor de código',
    },
    ejercicio: {
      anterior: '← Anterior',
      siguiente: 'Siguiente →',
      contador: 'Ejercicio {actual} de {total} · {superados} {plural}',
      ejecutar: 'Ejecutar',
      ejecutando: 'Ejecutando…',
      reiniciarCodigo: '↺ Reiniciar código',
      confirmReinicioCodigo:
        '¿Volver al código inicial? Se borrará lo que hayas escrito y este ejercicio dejará de contar como superado.',
      versus: 'VS',
      exitoGenerico: '¡Bien hecho!',
      pistaGenerica: 'Aún no es correcto. Inténtalo de nuevo.',
      ariaDescripcion: 'Descripción del ejercicio',
      ariaNavegacion: 'Navegación entre ejercicios',
    },
    // Solo la narrativa de la carta se traduce. Las etiquetas de stats (Vida,
    // Ataque, Defensa) NO están aquí a propósito: nombran los datos que el
    // alumno maneja en el código, que no se traduce (ver carta-pokemon.js).
    carta: {
      equipo: 'Team Rocket',
      debilitado: 'Debilitado',
      imagenRota: 'La imagen no se ha podido cargar: prueba con otra URL en sprite.',
    },
    entrenador: {
      titulo: 'Entrenador',
      vacio: 'Ejecuta tu código: tus acciones se registrarán aquí.',
    },
  },
  // Entradas del registro de combate (carta del entrenador). Las acciones de
  // los ejercicios empujan eventos { clave, params } a mundo.registro, sin
  // prosa (la mecánica y el texto van separados, como en los errores), y la
  // vista resuelve aquí cada clave con t().
  registro: {
    pocion: 'Has usado una Poción: {nombre} recupera toda su vida.',
    golpe: '{atacante} golpea a {defensor} y le quita {dano} puntos de vida.',
    golpeEficaz: '¡Es supereficaz! {atacante} golpea a {defensor} y le quita {dano} puntos de vida.',
    golpePocoEficaz: 'No es muy eficaz… {atacante} golpea a {defensor} y le quita {dano} puntos de vida.',
    golpeDebilita: '{atacante} golpea a {defensor} y lo debilita.',
    patada: '{atacante} patea a {defensor} y le quita {dano} puntos de vida.',
    zarpazo: '{atacante} araña a {defensor} y le quita {dano} puntos de vida.',
    recuento: 'Pokémon debilitados en el equipo: {cantidad}.',
    curacion: '{nombre} recupera toda su vida.',
    saco: '{nombre} machaca el saco: su ataque sube a {ataque}.',
    meditar: '{nombre} medita: su defensa sube a {defensa}.',
    presentacion: '¡Adelante, {ficha}!',
    eleccion: '¡{nombre}, yo te elijo!',
  },
  errores: {
    sintaxis:
      'Tu orden no está bien escrita y el Pokémon no la entiende. Revisa los paréntesis, las comillas y los signos.',
    hueco: 'Te has dejado un hueco ____ sin rellenar. Sustitúyelo por lo que falta.',
    noDefinido: 'En este combate no existe nada llamado «{nombre}». ¿Lo has escrito bien?',
    noFuncion: '«{nombre}» no es una acción que puedas usar en este combate.',
    propiedad: 'Has intentado tocar algo que no existe en el Pokémon. Revisa el nombre de la propiedad.',
    timeout:
      'Tu código tarda demasiado en ejecutarse. ¿Quizás hay un bucle que no termina nunca?',
    interno: 'Algo ha ido mal por dentro. Vuelve a intentarlo.',
    // El genérico incluye el mensaje crudo del navegador (en inglés) citado
    // como detalle técnico: ocultarlo dejaría al alumno sin nada que enseñar
    // al profesor cuando falla algo que el traductor no reconoce.
    generico: 'Algo inesperado ha fallado en el combate. Mensaje técnico: «{mensaje}»',
  },
  temas: {
    variables: 'Variables, tipos y operadores',
    condicionales: 'Condicionales',
    bucles: 'Bucles',
    'estructuras-datos': 'Estructuras de datos',
    funciones: 'Funciones',
    objetos: 'Orientación a objetos',
  },
  ejercicios: {
    '01-variables-ataque': {
      concepto: 'Variables',
      titulo: 'El ataque de Pikachu',
      enunciado:
        'Pikachu va a entrar en combate, pero su ataque es demasiado bajo. Declara una variable con el valor `100`; el código ya está preparado para usarla y subir su ataque.',
      exito: '¡Genial! El ataque de Pikachu ahora es 100. Está listo para luchar.',
      pista: 'En lugar de ____ escribe el número 100.',
    },
    '02-variables-apodo': {
      concepto: 'Tipos de datos: texto',
      titulo: 'El apodo',
      enunciado:
        'Antes del combate, dale un apodo a Pikachu. Un apodo es un texto: se escribe entre comillas. Escríbelo en `apodo` (aparecerá como su nombre en la carta) y luego únelo con su movimiento para formar su grito de guerra (saldrá en un globo bajo el sprite). Con `+` los textos se encadenan uno tras otro, no se suman.',
      exito: '¡Ese es su grito de guerra! Pikachu luce su apodo y lo has formado uniendo textos con `+`.',
      pista: 'Un texto va entre comillas: `"Rayo"`. Para el grito, encadena con `+`: `apodo + " usa " + movimiento`.',
    },
    '03-variables-estado': {
      concepto: 'Tipos de datos: booleano',
      titulo: 'Estado alterado',
      enunciado:
        'Un ataque venenoso alcanza a Bulbasaur y queda envenenado. Para curarlo tendrás que saber si debes usar el antídoto o no, y eso es un sí o un no: justo lo que guarda un valor booleano, que solo puede ser `true` (verdadero) o `false` (falso). Marca su estado `envenenado` con el booleano que corresponde; ese dato decidirá más adelante si hay que aplicar el antídoto.',
      exito: '¡Anotado! Bulbasaur está envenenado. Con ese sí/no guardado, el juego ya puede decidir si usar el antídoto.',
      pista: 'Está envenenado, así que el valor es `true`.',
    },
    '04-variables-subir-nivel': {
      concepto: 'Constantes y variables',
      titulo: 'Subir de nivel',
      enunciado:
        'Pikachu gana experiencia y sube de nivel. Su nivel empieza en `5` y va a cambiar, por eso se declara con `let` y no con `const`: una constante no se puede reasignar, pero una variable `let` sí. Súbele un nivel reasignando `nivel` para que valga `6`.',
      exito: '¡Pikachu sube al nivel 6! Con `let` puedes reasignar la variable; con `const` no.',
      pista: 'Reasigna la variable sumándole uno: `nivel = nivel + 1`.',
    },
    '05-variables-danza-espada': {
      concepto: 'Operadores y expresiones',
      titulo: 'Danza Espada',
      enunciado:
        'Scyther usa Danza Espada y duplica su ataque. Su ataque actual vale `50`: escribe una expresión que calcule el doble.',
      exito: '¡Increíble! Scyther ha duplicado su ataque hasta 100.',
      pista: 'Multiplica el valor actual: ataque * 2.',
    },
    '06-variables-dano': {
      concepto: 'Operadores aritméticos',
      titulo: 'El daño del golpe',
      enunciado:
        'Pikachu ataca a un Meowth del Team Rocket (`pokemonEnemigo`). El daño de su golpe es su `ataque` menos la `defensa` del rival: cuanta más defensa, menos daño. Más allá de multiplicar, tienes también `+`, `-` y `/` para calcular. Escribe la expresión del daño; el código ya se lo resta a la vida del rival.',
      exito: '¡Golpe certero! Has calculado el daño restando la defensa al ataque.',
      pista: 'Resta la defensa al ataque: `ataque - defensa`.',
    },
    '07-condicional-pocion': {
      concepto: 'Condicionales',
      titulo: 'La poción justa',
      enunciado:
        'Solo debes curar a Charmander si está malherido. El código ya saca su vida actual; si es menor que `20`, usa una poción con `usarPocion()`. Si no, no hagas nada. Completa la condición.',
      exito: '¡Bien pensado! Charmander solo gasta la poción cuando de verdad la necesita.',
      pista: 'La condición es: vida < 20.',
    },
    '08-condicional-rival': {
      concepto: 'Condicionales',
      titulo: 'Plantar cara a Team Rocket',
      enunciado:
        'Un Meowth del Team Rocket (`pokemonEnemigo`) te corta el paso. El código ya saca tu `ataque` y su `defensa`; golpéalo solo si tu ataque supera su defensa. Completa la condición.',
      exito: '¡Toma! Has dejado fuera de combate al Meowth del Team Rocket.',
      pista: 'La condición es: ataque > defensa.',
    },
    '09-condicional-curar-atacar': {
      concepto: 'Condicionales: if/else',
      titulo: 'Curar o atacar',
      enunciado:
        'Bulbasaur planta cara a un Meowth de Team Rocket y hay que decidir entre dos caminos: si está malherido (su `vida` es menor que `40`), cúralo con `usarPocion()`; si no, ataca con `atacar()`. Con `if`/`else` tu código elige siempre exactamente una de las dos ramas. Completa la condición y coloca cada acción en su rama.',
      exito: '¡Buena decisión! Tu código elige la rama correcta en cada combate: cura cuando hace falta y ataca cuando no.',
      pista: 'La condición es `vida < 40`. En la rama del `if` va `usarPocion();` y en la del `else`, `atacar();`.',
    },
    '10-condicional-ventaja-tipo': {
      concepto: 'Condicionales: cadena else if',
      titulo: 'Ventaja de tipo',
      enunciado:
        'En Pokémon el daño depende del tipo: el Agua de Squirtle es supereficaz contra el Fuego (daño doble), poco eficaz contra la Planta (mitad) y normal contra el resto. Una cadena `if` / `else if` / `else` prueba las condiciones en orden y ejecuta solo la primera que se cumple. El código ya saca el `tipo` del rival y resuelve el caso del Fuego: completa la comparación con `"Planta"` (los textos se comparan con `===`) y los multiplicadores que faltan.',
      exito: '¡Dominas la tabla de tipos! La cadena elige el multiplicador correcto para cada rival.',
      pista: 'La rama que falta es `tipo === "Planta"` con multiplicador `0.5`; en el `else` va el `1` de los demás tipos.',
    },
    '11-condicional-plan-combate': {
      concepto: 'Operadores lógicos',
      titulo: 'Plan de combate',
      enunciado:
        'Traza el plan: Pikachu solo debe golpear con `golpear()` si su `ataque` supera la `defensa` del rival y además le queda `vida` (mayor que `0`): un Pokémon debilitado no puede luchar. El operador `&&` (Y) une dos condiciones y solo da verdadero si se cumplen las dos; sus hermanos son `||` (O, basta con una) y `!` (NO, la niega). Completa la condición compuesta.',
      exito: '¡Plan perfecto! Pikachu solo ataca cuando puede ganar el intercambio: las dos condiciones se cumplen a la vez.',
      pista: 'Une las dos comparaciones con `&&`: `ataque > defensa && vida > 0`.',
    },
    '12-bucle-while': {
      concepto: 'Bucles',
      titulo: 'Sin tregua',
      enunciado:
        'El Meowth del Team Rocket (`pokemonEnemigo`) aguanta varios golpes. Pikachu debe golpear con `golpear()` una y otra vez hasta tumbarlo. Completa la condición del `while`: que el bucle se repita mientras la vida del rival sea mayor que `0`.',
      exito: '¡Sin tregua! Pikachu ha seguido golpeando hasta tumbar al Meowth.',
      pista: 'La condición es: pokemonEnemigo.vida > 0. El bucle se repite mientras al rival le quede vida, y cada golpe se la baja.',
    },
    '13-bucle-for-doble-patada': {
      concepto: 'Bucle for',
      titulo: 'Doble Patada',
      enunciado:
        'Hitmonlee usa Doble Patada: dos patadas, ni una más. Cuando sabes de antemano cuántas veces repetir algo, el bucle `for` es tu movimiento: un contador que empieza en `1`, una condición que decide si toca otra vuelta y un paso que lo hace crecer. Completa el límite de la condición para que `patear()` se ejecute exactamente `2` veces.',
      exito: '¡Doble impacto! El for ha repetido la patada exactamente dos veces.',
      pista: 'El contador empieza en 1 y debe seguir mientras `patada <= 2`: el límite es `2`.',
    },
    '14-bucle-for-golpes-furia': {
      concepto: 'Bucle for con límite variable',
      titulo: 'Golpes Furia',
      enunciado:
        'Golpes Furia golpea entre 2 y 5 veces, y cada uso fija cuántas. El código ya saca `veces` del movimiento; completa la condición del `for` para que `golpear()` se repita exactamente esas veces. Ojo: escribir los golpes a mano no sirve, porque el número cambia en cada combate.',
      exito: '¡Ataque frenético! El for ha dado justo los golpes que pedía el movimiento, valgan 2 o 5.',
      pista: 'La condición compara el contador con el dato: `golpe <= veces`.',
    },
    '15-equipo-recuento': {
      concepto: 'Listas: recorrido con bucle',
      titulo: 'Recuento tras la batalla',
      enunciado:
        'Tu `equipo` es una lista: una colección ordenada de Pokémon donde `equipo[0]` es el primero y `equipo.length` dice cuántos hay. Tras la batalla, recórrela con un `for` y cuenta cuántos miembros están debilitados (su `vida` es igual a `0`; la igualdad se comprueba con `===`); el código ya comunica el total con `informar(...)`. Completa la condición y la suma del contador.',
      exito: '¡Recuento correcto! Has recorrido la lista entera y contado solo los que cumplen la condición.',
      pista: 'La condición es `equipo[i].vida === 0` y el contador crece con `debilitados + 1`.',
    },
    '16-equipo-mas-fuerte': {
      concepto: 'Listas: búsqueda del máximo',
      titulo: 'El más fuerte del equipo',
      enunciado:
        'Elige al Pokémon de más `ataque` del `equipo` para abrir el siguiente combate. El truco clásico: guarda un candidato (empieza siendo el primero, `equipo[0]`) y recorre el resto de la lista; cada vez que uno lo supere, el relevo: pasa a ser el nuevo candidato. Completa la comparación y el relevo; `elegir(...)` ya manda al ganador al combate.',
      exito: '¡Buen ojo! Has recorrido la lista y el candidato final es el de más ataque, esté donde esté.',
      pista: 'Compara `equipo[i].ataque > masFuerte.ataque` y, si se cumple, el relevo es `masFuerte = equipo[i]`.',
    },
    '17-equipo-centro-pokemon': {
      concepto: 'Listas: método forEach',
      titulo: 'El Centro Pokémon',
      enunciado:
        'Las listas traen sus propios recorridos: `forEach` ejecuta una función una vez por cada miembro, sin contador ni condición que escribir. La función flecha `(miembro) => { … }` recibe en `miembro` cada Pokémon del `equipo`, uno por vuelta. Rellena el cuerpo para curar a cada uno con `curar(miembro)`: la enfermera del Centro Pokémon hace el resto.',
      exito: '¡Equipo al completo y como nuevo! forEach ha pasado por todos los miembros, fueran los que fueran.',
      pista: 'En el cuerpo va `curar(miembro);`: forEach ya se encarga de repetirlo para cada Pokémon.',
    },
    '18-equipo-fichas': {
      concepto: 'Listas: método map',
      titulo: 'La ficha del equipo',
      enunciado:
        'Toca presentar al equipo. `map` recorre la lista y fabrica una lista nueva del mismo tamaño: para cada miembro guarda lo que devuelva la función flecha. Construye la ficha de cada Pokémon uniendo textos, como en «El apodo»: su `nombre`, un espacio y su `tipo` entre paréntesis, por ejemplo `"Pikachu (Eléctrico)"`. `presentar(...)` anunciará la lista resultante.',
      exito: '¡Presentación estelar! map ha convertido la lista de Pokémon en una lista de fichas, una por miembro.',
      pista: 'Devuelve `miembro.nombre + " (" + miembro.tipo + ")"`: el espacio y los paréntesis de la ficha son texto entre comillas.',
    },
    '19-funcion-entrenamiento': {
      concepto: 'Funciones: definir y llamar',
      titulo: 'La rutina de entrenamiento',
      enunciado:
        'Una función agrupa varios pasos bajo un nombre, para escribirlos una sola vez y repetirlos con una sola llamada. Machop entrena a diario la misma rutina: machacar el saco (sube su `ataque`) y meditar (sube su `defensa`). Escribe el cuerpo de la función `entrenar()` con esas dos acciones, `machacarSaco()` y `meditar()`; el código ya la llama una vez por cada día que dure el plan.',
      exito: '¡Entrenamiento completado! Has escrito la rutina una sola vez y la función la ha repetido cada día.',
      pista: 'En el cuerpo van las dos llamadas: `machacarSaco();` y `meditar();`.',
    },
    '20-funcion-botiquin': {
      concepto: 'Funciones: parámetros',
      titulo: 'El botiquín del equipo',
      enunciado:
        'Un parámetro hace que la misma función sirva para cualquier Pokémon: al que llegue en cada llamada, dentro de `atender` se le llama `pokemon`, sea quien sea. Completa la función para dar una poción, `darPocion(pokemon)`, solo a quien la necesita: los que tienen la `vida` por debajo de `30`. El código ya pasa revista al `equipo` llamando a `atender` con cada miembro.',
      exito: '¡Botiquín bien administrado! La misma función ha decidido por cada miembro: poción a los malheridos y, a los sanos, ni gastarla.',
      pista: 'La condición es `pokemon.vida < 30`, y dentro va `darPocion(pokemon);`.',
    },
    '21-funcion-dano': {
      concepto: 'Funciones: valor de retorno',
      titulo: 'La fórmula del daño',
      enunciado:
        'Una función también puede calcular un resultado y entregarlo con `return` a quien la llamó. Recupera la fórmula de «El daño del golpe»: el `ataque` del atacante menos la `defensa` del defensor. Haz que `calcularDano` la devuelva usando sus dos parámetros; el código ya la usa dos veces, una contra cada rival del Team Rocket.',
      exito: '¡Doble golpe! La misma fórmula, escrita una sola vez, ha calculado el daño justo contra cada rival.',
      pista: 'Devuelve `atacante.ataque - defensor.defensa`: los parámetros son los Pokémon de cada llamada.',
    },
    '22-objeto-pokemon': {
      concepto: 'Objetos',
      titulo: '¡Yo te elijo!',
      enunciado:
        'Hasta ahora has usado los Pokémon que te dábamos; hoy inventas el tuyo de arriba abajo. Un objeto agrupa en propiedades todos los datos de una misma cosa. Rellena las suyas: su `nombre`, su `tipo`, su `ataque` y, en `sprite`, la URL de una imagen de internet (clic derecho sobre una imagen y copia su dirección). Al final, `entrarEnCombate(miPokemon)` lo hace aparecer en la escena; si la imagen no carga, la carta te avisará para que pruebes con otra URL.',
      exito: '¡Ahí está tu Pokémon, con su carta y su foto! Un objeto guarda juntos todos los datos de una misma cosa.',
      pista: 'Los textos van entre comillas: `nombre: "Dracofuego"`, `sprite: "https://…"` (una dirección que empiece por http). El ataque es un número: `ataque: 70`.',
    },
    '23-clase-pokemon': {
      concepto: 'Clases y constructores',
      titulo: 'La fábrica de Pokémon',
      enunciado:
        'Una clase es el molde para fabricar objetos: su `constructor` recibe los datos y los guarda en el objeto con `this`. Completa el constructor para que guarde también el `ataque` y el `sprite`, y fabrica con `new` dos Pokémon inventados con nombres distintos, cada uno con la URL de su imagen. Los dos entrarán en combate.',
      exito: '¡Dos Pokémon salidos del mismo molde! Cada `new` construye un objeto distinto con sus propios datos.',
      pista: 'En el constructor: `this.ataque = ataque;` y `this.sprite = sprite;`. Después fabrica: `new Pokemon("Dracofuego", "Fuego", 70, "https://…")`.',
    },
  },
};
