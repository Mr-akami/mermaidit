import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import mermaid from 'mermaid';

mermaid.initialize({
  startOnLoad: false,
  theme: 'dark',
  sequence: {
    actorMargin: 80,
    messageMargin: 40,
  },
});

let renderCounter = 0;

@customElement('seq-canvas')
export class SeqCanvas extends LitElement {
  static styles = css`
    :host {
      display: block;
      width: 100%;
      height: 100%;
      overflow: auto;
    }

    .container {
      min-width: 100%;
      min-height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem;
    }

    .svg-wrapper {
      background: var(--color-bg);
      border-radius: 8px;
      padding: 1rem;
    }

    .placeholder {
      color: var(--color-text-muted);
      font-style: italic;
    }

    .error {
      color: #e94560;
      padding: 1rem;
      font-family: monospace;
      white-space: pre-wrap;
      max-width: 600px;
    }
  `;

  @property({ type: String })
  mermaidCode = '';

  @state()
  private svgContent = '';

  @state()
  private error = '';

  private previousCode = '';

  protected updated(changedProperties: Map<string, unknown>) {
    if (changedProperties.has('mermaidCode') && this.mermaidCode !== this.previousCode) {
      this.previousCode = this.mermaidCode;
      this.renderMermaid();
    }
  }

  private async renderMermaid() {
    if (!this.mermaidCode.trim()) {
      this.svgContent = '';
      this.error = '';
      return;
    }

    try {
      const id = `mermaid-${++renderCounter}`;
      const { svg } = await mermaid.render(id, this.mermaidCode);
      this.svgContent = svg;
      this.error = '';
    } catch (e) {
      this.error = e instanceof Error ? e.message : String(e);
      this.svgContent = '';
    }
  }

  render() {
    if (this.error) {
      return html`
        <div class="container">
          <div class="error">${this.error}</div>
        </div>
      `;
    }

    return html`
      <div class="container">
        ${this.svgContent
          ? html`<div class="svg-wrapper" .innerHTML=${this.svgContent}></div>`
          : html`<div class="placeholder">Diagram will render here</div>`}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'seq-canvas': SeqCanvas;
  }
}
