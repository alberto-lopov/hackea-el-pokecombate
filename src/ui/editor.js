import { EditorView, basicSetup } from 'codemirror';
import { javascript } from '@codemirror/lang-javascript';

// Monta un editor CodeMirror 6 con resaltado de JavaScript dentro del
// contenedor indicado y expone funciones para leer y reemplazar el código.
export function crearEditor(contenedor, codigoInicial) {
  const vista = new EditorView({
    doc: codigoInicial,
    extensions: [basicSetup, javascript()],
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
