import { EditorView, basicSetup } from 'codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { oneDark } from '@codemirror/theme-one-dark';

// Monta un editor CodeMirror 6 con resaltado de JavaScript dentro del
// contenedor indicado y expone funciones para leer y reemplazar el código.
// Usa el tema One Dark para que el código tenga buen contraste y sea legible.
export function crearEditor(contenedor, codigoInicial) {
  const vista = new EditorView({
    doc: codigoInicial,
    extensions: [basicSetup, javascript(), oneDark],
    parent: contenedor,
  });

  return {
    obtenerCodigo() {
      return vista.state.doc.toString();
    },
    ponerCodigo(codigo) {
      vista.dispatch({
        changes: { from: 0, to: vista.state.doc.length, insert: codigo },
      });
    },
  };
}
