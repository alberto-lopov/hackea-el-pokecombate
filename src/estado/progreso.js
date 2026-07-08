// Estado persistente del alumno en localStorage: qué ejercicios ha superado
// (y con qué código los superó), y el último código que escribió en cada uno,
// para que no pierda su trabajo al recargar. `codigo` es el borrador vivo del
// editor; `soluciones` guarda el código con el que se superó cada ejercicio,
// que sobrevive aunque el alumno siga trasteando después (pensado para poder
// exportar los resultados al profesor). Mantiene un espejo en memoria y
// reescribe el almacén en cada cambio.
const CLAVE_ALMACEN = 'pokemon-programacion';

// Los defaults van primero: un almacén guardado con una versión anterior (sin
// alguna sección) queda normalizado al cargarlo.
function cargar() {
  try {
    return {
      superados: {},
      codigo: {},
      soluciones: {},
      ...JSON.parse(localStorage.getItem(CLAVE_ALMACEN)),
    };
  } catch {
    return { superados: {}, codigo: {}, soluciones: {} };
  }
}

// Oyentes a los que avisar cuando el progreso cambia, para que cualquier vista
// que dependa de él (lista, barra lateral, contador) se mantenga sincronizada
// sin tener que cachear copias propias ni saber unas de otras.
const oyentes = new Set();

// Suscribe una función a los cambios de progreso y devuelve la baja. Pensada
// para que un componente se apunte al montarse y se dé de baja al desmontarse.
export function suscribir(oyente) {
  oyentes.add(oyente);
  return () => oyentes.delete(oyente);
}

function guardar() {
  try {
    localStorage.setItem(CLAVE_ALMACEN, JSON.stringify(almacen));
  } catch {
    // Sin almacenamiento (cuota llena, navegación privada…) el progreso vive
    // solo en memoria durante la sesión: la app sigue funcionando y avisando a
    // los oyentes, únicamente se pierde la persistencia entre recargas.
  }
  for (const oyente of oyentes) oyente();
}

const almacen = cargar();

export function codigoGuardado(idEjercicio) {
  return almacen.codigo[idEjercicio];
}

export function guardarCodigo(idEjercicio, codigo) {
  almacen.codigo[idEjercicio] = codigo;
  guardar();
}

// Descarta el código guardado de un ejercicio, para volver a su andamiaje
// inicial. No toca si está superado.
export function borrarCodigo(idEjercicio) {
  delete almacen.codigo[idEjercicio];
  guardar();
}

export function estaSuperado(idEjercicio) {
  return Boolean(almacen.superados[idEjercicio]);
}

// Marca el ejercicio como superado y conserva el código con el que se logró.
// Si se vuelve a superar con otro código, la solución guardada se actualiza a
// la última. Invariante: hay solución guardada si y solo si está superado.
export function marcarSuperado(idEjercicio, codigo) {
  almacen.superados[idEjercicio] = true;
  if (codigo !== undefined) almacen.soluciones[idEjercicio] = codigo;
  guardar();
}

export function desmarcarSuperado(idEjercicio) {
  delete almacen.superados[idEjercicio];
  delete almacen.soluciones[idEjercicio];
  guardar();
}

// Código con el que el alumno superó el ejercicio (undefined si no lo ha
// superado). Es la base de la futura exportación de resultados al profesor.
export function solucionGuardada(idEjercicio) {
  return almacen.soluciones[idEjercicio];
}

// Soluciones ganadoras de los ejercicios existentes, por id, para exportar el
// progreso al profesor. Filtra a los ids dados por la misma razón que
// contarSuperados: el almacén puede arrastrar soluciones de ejercicios
// retirados en versiones anteriores, y no deben colarse en la exportación.
export function solucionesGuardadas(idsExistentes) {
  const soluciones = {};
  for (const id of idsExistentes) {
    if (almacen.soluciones[id] !== undefined) soluciones[id] = almacen.soluciones[id];
  }
  return soluciones;
}

// Cuenta los superados de entre los ids dados (los ejercicios que existen
// ahora): el almacén puede arrastrar marcas de ejercicios retirados en
// versiones anteriores, y no deben inflar el contador ("10 de 9 superados").
export function contarSuperados(idsExistentes) {
  return idsExistentes.filter((id) => almacen.superados[id]).length;
}

// Recuerda en qué ejercicio está el alumno (por id, no por posición, para que
// sobreviva a un reordenado) y lo olvida al volver a la lista. Permite reabrir
// donde se quedó si recarga la página.
export function recordarUltimo(idEjercicio) {
  almacen.ultimo = idEjercicio;
  guardar();
}

export function olvidarUltimo() {
  delete almacen.ultimo;
  guardar();
}

export function ultimoEjercicio() {
  return almacen.ultimo;
}

// Borra todo el progreso (superados y código guardado). Vacía el espejo en
// memoria en vez de reasignarlo para conservar la referencia compartida.
export function reiniciar() {
  almacen.superados = {};
  almacen.codigo = {};
  almacen.soluciones = {};
  delete almacen.ultimo;
  guardar();
}
