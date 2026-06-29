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
      extensions: [basicSetup, javascript(), oneDark],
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
    this.vista.dispatch({
      changes: { from: 0, to: this.vista.state.doc.length, insert: codigo },
    });
  }
}

customElements.define('editor-codigo', EditorCodigo);
