import { LitElement, html } from 'lit';
import { EditorView, basicSetup } from 'codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { oneDark } from '@codemirror/theme-one-dark';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags } from '@lezer/highlight';
import { t } from '../i18n/index.js';

// El gris de comentarios de One Dark (#7d8799) no llega al contraste AA
// (4.5:1) sobre el fondo del editor, y el andamiaje didáctico vive en los
// comentarios. Este estilo lo sustituye por un gris más claro que sí cumple
// sobre el fondo y sobre la línea activa. Los estilos de resaltado montados
// antes ganan en el CSS generado, así que esta extensión debe ir ANTES que
// oneDark en la lista de extensiones.
const comentariosAccesibles = syntaxHighlighting(
  HighlightStyle.define([{ tag: tags.comment, color: '#9aa5b5' }])
);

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
        comentariosAccesibles,
        oneDark,
        // El contenteditable de CodeMirror es un textbox ARIA y necesita
        // nombre accesible; sin él, el lector de pantalla anuncia un campo
        // anónimo.
        EditorView.contentAttributes.of({ 'aria-label': t('interfaz.editor.aria') }),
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
