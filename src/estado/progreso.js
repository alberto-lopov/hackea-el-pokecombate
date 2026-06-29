// Estado persistente del alumno en localStorage: qué ejercicios ha superado y
// el último código que escribió en cada uno, para que no pierda su trabajo al
// recargar. Mantiene un espejo en memoria y reescribe el almacén en cada cambio.
const CLAVE_ALMACEN = 'pokemon-programacion';

function cargar() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_ALMACEN)) ?? { superados: {}, codigo: {} };
  } catch {
    return { superados: {}, codigo: {} };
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
  localStorage.setItem(CLAVE_ALMACEN, JSON.stringify(almacen));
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

export function marcarSuperado(idEjercicio) {
  almacen.superados[idEjercicio] = true;
  guardar();
}

export function desmarcarSuperado(idEjercicio) {
  delete almacen.superados[idEjercicio];
  guardar();
}

export function contarSuperados() {
  return Object.values(almacen.superados).filter(Boolean).length;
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
  delete almacen.ultimo;
  guardar();
}
