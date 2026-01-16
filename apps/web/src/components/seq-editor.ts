import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('seq-editor')
export class SeqEditor extends LitElement {
  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      height: 100%;
    }

    .header {
      padding: 0.5rem 1rem;
      background: var(--color-primary);
      font-weight: bold;
      font-size: 0.9rem;
    }

    textarea {
      flex: 1;
      padding: 1rem;
      border: none;
      background: var(--color-surface);
      color: var(--color-text);
      font-family: var(--font-mono);
      font-size: 0.9rem;
      resize: none;
      outline: none;
    }

    textarea::placeholder {
      color: var(--color-text-muted);
    }
  `;

  @property({ type: String })
  value = '';

  render() {
    return html`
      <div class="header">Mermaid Code</div>
      <textarea
        .value=${this.value}
        @input=${this.handleInput}
        placeholder="Enter Mermaid sequence diagram code..."
      ></textarea>
    `;
  }

  private handleInput(e: Event) {
    const target = e.target as HTMLTextAreaElement;
    this.dispatchEvent(
      new CustomEvent('change', {
        detail: target.value,
        bubbles: true,
        composed: true,
      })
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'seq-editor': SeqEditor;
  }
}
