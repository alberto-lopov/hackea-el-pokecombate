import { LitElement, html } from 'lit';
import { EditorView, basicSetup } from 'codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { oneDark } from '@codemirror/theme-one-dark';

// Componente que aloja un editor CodeMirror 6 con resaltado de JavaScript y el
// tema One Dark. CodeMirror gestiona su propio DOM, así que el EditorView se
// crea una sola vez en firstUpdated() sobre un contenedor estable; el componente
// no tiene propiedades reactivas, de modo que Lit no vuelve a renderizar encima.
// Usa light DOM para que estilos.css (.editor, .cm-*) aplique sin Shadow DOM.
export class EditorCodigo extends LitElement {
  createRenderRoot() {
    return this;
  }

  firstUpdated() {
    this.vista = new EditorView({
      doc: '',
      extensions: [
        basicSetup,
        javascript(),
        oneDark,
        // Avisa hacia arriba cuando el alumno edita, para que quien aloja el
        // editor pueda persistir el código sin acoplar este componente al
        // almacén. Los cambios programáticos (ponerCodigo) no cuentan: solo
        // las ediciones del usuario.
        EditorView.updateListener.of((actualizacion) => {
          if (actualizacion.docChanged && !this.cambioProgramatico) {
            this.dispatchEvent(new CustomEvent('codigo-cambiado', { bubbles: true }));
          }
        }),
      ],
      parent: this.querySelector('.editor'),
    });
  }

  render() {
    return html`<div class="editor"></div>`;
  }

  obtenerCodigo() {
    return this.vista.state.doc.toString();
  }

  ponerCodigo(codigo) {
    // dispatch es síncrono, así que la bandera silencia el updateListener solo
    // durante esta sustitución.
    this.cambioProgramatico = true;
    this.vista.dispatch({
      changes: { from: 0, to: this.vista.state.doc.length, insert: codigo },
    });
    this.cambioProgramatico = false;
  }
}

customElements.define('editor-codigo', EditorCodigo);
