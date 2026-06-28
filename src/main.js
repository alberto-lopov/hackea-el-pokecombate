import { ejercicios } from './ejercicios/indice.js';
import { ejecutarEjercicio } from './motor/ejecutar.js';
import { obtenerSprite } from './motor/sprites.js';
import { crearEditor } from './ui/editor.js';
import { crearCombate } from './ui/combate.js';
import { crearFeedback } from './ui/feedback.js';
import { crearNavegacion } from './ui/navegacion.js';

const CLAVE_ALMACEN = 'pokemon-programacion';

// --- Estado persistente (localStorage) -------------------------------------
// Recuerda los ejercicios superados y el último código escrito por ejercicio,
// para que el alumno no pierda su trabajo al recargar.
function cargarAlmacen() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_ALMACEN)) ?? { superados: {}, codigo: {} };
  } catch {
    return { superados: {}, codigo: {} };
  }
}

function guardarAlmacen(almacen) {
  localStorage.setItem(CLAVE_ALMACEN, JSON.stringify(almacen));
}

const almacen = cargarAlmacen();
let indiceActual = 0;

// --- Referencias del DOM ----------------------------------------------------
const elementos = {
  titulo: document.getElementById('titulo-ejercicio'),
  saber: document.getElementById('saber-ejercicio'),
  enunciado: document.getElementById('texto-enunciado'),
  sprite: document.getElementById('sprite'),
  contenedorEditor: document.getElementById('editor'),
  feedback: document.getElementById('feedback'),
  botonEjecutar: document.getElementById('boton-ejecutar'),
  botonAnterior: document.getElementById('boton-anterior'),
  botonSiguiente: document.getElementById('boton-siguiente'),
  progreso: document.getElementById('progreso'),
};

const combate = crearCombate(elementos.sprite);
const feedback = crearFeedback(elementos.feedback);
const navegacion = crearNavegacion({
  elementoProgreso: elementos.progreso,
  botonAnterior: elementos.botonAnterior,
  botonSiguiente: elementos.botonSiguiente,
});

// El editor se crea una sola vez y se reutiliza cambiando su contenido.
const editor = crearEditor(elementos.contenedorEditor, '');

function contarSuperados() {
  return Object.values(almacen.superados).filter(Boolean).length;
}

async function mostrarEjercicio(indice) {
  indiceActual = indice;
  const ejercicio = ejercicios[indice];

  elementos.titulo.textContent = ejercicio.titulo;
  elementos.saber.textContent = `${ejercicio.concepto} · ${ejercicio.saber}`;
  elementos.enunciado.textContent = ejercicio.enunciado;

  const codigoGuardado = almacen.codigo[ejercicio.id];
  editor.ponerCodigo(codigoGuardado ?? ejercicio.codigoInicial);

  feedback.limpiar();
  navegacion.actualizar({ indice, total: ejercicios.length, superados: contarSuperados() });

  // Mientras llega el sprite de PokéAPI, ocultamos el hueco de la imagen.
  combate.mostrarSprite(null);
  const url = await obtenerSprite(ejercicio.pokemon);
  combate.mostrarSprite(url);
}

function ejecutar() {
  const ejercicio = ejercicios[indiceActual];
  const codigo = editor.obtenerCodigo();

  almacen.codigo[ejercicio.id] = codigo;
  const resultado = ejecutarEjercicio(ejercicio, codigo);

  feedback.mostrar(resultado);
  if (resultado.superado) {
    combate.animarAcierto();
    almacen.superados[ejercicio.id] = true;
  } else {
    combate.animarFallo();
  }

  guardarAlmacen(almacen);
  navegacion.actualizar({
    indice: indiceActual,
    total: ejercicios.length,
    superados: contarSuperados(),
  });
}

// --- Eventos ----------------------------------------------------------------
elementos.botonEjecutar.addEventListener('click', ejecutar);
elementos.botonAnterior.addEventListener('click', () => {
  if (indiceActual > 0) mostrarEjercicio(indiceActual - 1);
});
elementos.botonSiguiente.addEventListener('click', () => {
  if (indiceActual < ejercicios.length - 1) mostrarEjercicio(indiceActual + 1);
});

mostrarEjercicio(0);
