import { html } from 'lit';

// Marcado ligero para los enunciados: el texto entre comillas invertidas se
// pinta como código en monoespaciado, para que nombres de variables, llamadas
// (`usarPocion()`) y condiciones (`vida < 20`) no se confundan con la prosa.
// No se admite HTML arbitrario: el texto plano se interpola como nodo de texto
// (Lit lo escapa) y el código va en un <code>, así que no hay inyección posible.

// Parte un enunciado por las comillas invertidas en segmentos { tipo, valor }.
// Los tramos en posición impar (entre dos comillas) son código; el resto, texto.
// Descarta los segmentos vacíos para no generar nodos de más. Función pura, sin
// dependencia de Lit, para poder probarla por separado.
export function partirFormato(texto) {
  return String(texto)
    .split('`')
    .map((valor, indice) => ({ tipo: indice % 2 === 1 ? 'codigo' : 'texto', valor }))
    .filter((segmento) => segmento.valor !== '');
}

// Convierte un enunciado con marcado ligero en una lista de nodos Lit: texto
// plano (escapado) y <code> para los tramos de código.
export function formatearTexto(texto) {
  return partirFormato(texto).map((segmento) =>
    segmento.tipo === 'codigo' ? html`<code>${segmento.valor}</code>` : segmento.valor,
  );
}
