// Catálogo de español: todo el texto visible de la aplicación en un único
// fichero. Añadir un idioma es añadir un fichero hermano (p. ej. en.js) con la
// misma forma y registrarlo en index.js. Las secciones son:
//   interfaz  → chrome de las vistas (botones, cabeceras, avisos, aria-labels).
//   errores   → mensajes del motor en clave Pokémon (ver motor/errores.js).
//   temas     → títulos de los temas por su código de saber del currículo.
//   ejercicios→ texto de cada ejercicio por id (titulo, concepto, enunciado…).
// Los códigos de saber (PRYC.2.A.x) y los identificadores del código no se
// traducen: son contenido técnico, no consigna.
export default {
  interfaz: {
    superadoSingular: 'superado',
    superadoPlural: 'superados',
    superadoSr: ' (superado)',
    lista: {
      titulo: 'Hackea el combate',
      contador: '{superados} de {total} {plural}',
      reiniciar: 'Reiniciar mi progreso',
      confirmReinicio:
        '¿Seguro que quieres reiniciar tu progreso? Se borrarán los ejercicios superados y el código que hayas guardado.',
    },
    barra: {
      aria: 'Ejercicios',
      volver: '← Todos los ejercicios',
    },
    ejercicio: {
      anterior: '← Anterior',
      siguiente: 'Siguiente →',
      contador: 'Ejercicio {actual} de {total} · {superados} {plural}',
      ejecutar: 'Ejecutar',
      reiniciarCodigo: '↺ Reiniciar código',
      confirmReinicioCodigo:
        '¿Volver al código inicial? Se borrará lo que hayas escrito y este ejercicio dejará de contar como superado.',
      versus: 'VS',
      exitoGenerico: '¡Bien hecho!',
      pistaGenerica: 'Aún no es correcto. Inténtalo de nuevo.',
      ariaDescripcion: 'Descripción del ejercicio',
      ariaNavegacion: 'Navegación entre ejercicios',
    },
  },
  errores: {
    sintaxis:
      'Tu orden no está bien escrita y el Pokémon no la entiende. Revisa los paréntesis, las comillas y los signos.',
    hueco: 'Te has dejado un hueco ____ sin rellenar. Sustitúyelo por lo que falta.',
    noDefinido: 'En este combate no existe nada llamado «{nombre}». ¿Lo has escrito bien?',
    noFuncion: '«{nombre}» no es una acción que puedas usar en este combate.',
    propiedad: 'Has intentado tocar algo que no existe en el Pokémon. Revisa el nombre de la propiedad.',
    generico: 'Algo ha fallado en el combate: {mensaje}',
  },
  temas: {
    'PRYC.2.A.1.1': 'Variables, tipos y operadores',
    'PRYC.2.A.1.2': 'Estructuras de control',
    'PRYC.2.A.1.3': 'Funciones',
    'PRYC.2.A.2.1': 'Orientación a objetos',
  },
  ejercicios: {},
};
