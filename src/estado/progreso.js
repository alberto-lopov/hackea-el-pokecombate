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

function guardar() {
  localStorage.setItem(CLAVE_ALMACEN, JSON.stringify(almacen));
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

// Borra todo el progreso (superados y código guardado). Vacía el espejo en
// memoria en vez de reasignarlo para conservar la referencia compartida.
export function reiniciar() {
  almacen.superados = {};
  almacen.codigo = {};
  guardar();
}
