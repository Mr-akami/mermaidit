import { LitElement, html, css } from 'lit';
import { customElement } from 'lit/decorators.js';

@customElement('seq-toolbar')
export class SeqToolbar extends LitElement {
  static styles = css`
    :host {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 0.5rem 1rem;
      background: var(--color-primary);
      border-bottom: 1px solid var(--color-accent);
    }

    .logo {
      font-weight: bold;
      font-size: 1.2rem;
      color: var(--color-accent);
    }

    .actions {
      display: flex;
      gap: 0.5rem;
      margin-left: auto;
    }

    button {
      padding: 0.4rem 0.8rem;
      border: none;
      border-radius: 4px;
      background: var(--color-surface);
      color: var(--color-text);
      cursor: pointer;
      font-size: 0.9rem;
    }

    button:hover {
      background: var(--color-accent);
    }
  `;

  render() {
    return html`
      <span class="logo">MermaidIt</span>
      <div class="actions">
        <button @click=${this.handleAddParticipant}>+ Participant</button>
        <button @click=${this.handleAddMessage}>+ Message</button>
        <button @click=${this.handleExport}>Export</button>
      </div>
    `;
  }

  private handleAddParticipant() {
    this.dispatchEvent(
      new CustomEvent('add-participant', { bubbles: true, composed: true })
    );
  }

  private handleAddMessage() {
    this.dispatchEvent(
      new CustomEvent('add-message', { bubbles: true, composed: true })
    );
  }

  private handleExport() {
    this.dispatchEvent(
      new CustomEvent('export', { bubbles: true, composed: true })
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'seq-toolbar': SeqToolbar;
  }
}
