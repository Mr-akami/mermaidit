import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import './seq-toolbar';
import './seq-canvas';
import './seq-editor';
import { generateId } from '../utils/id';

@customElement('seq-app')
export class SeqApp extends LitElement {
  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      height: 100%;
    }

    .main {
      flex: 1;
      display: flex;
      overflow: hidden;
    }

    .canvas-area {
      flex: 1;
      position: relative;
      background: var(--color-surface);
    }

    .editor-area {
      width: 400px;
      border-left: 1px solid var(--color-primary);
      display: flex;
      flex-direction: column;
    }
  `;

  @state()
  private mermaidCode = `sequenceDiagram
    participant A as Alice
    participant B as Bob
    A->>B: Hello Bob
    B->>A: Hi Alice`;

  @state()
  private participantCounter = 0;

  render() {
    return html`
      <seq-toolbar
        @add-participant=${this.handleAddParticipant}
        @add-message=${this.handleAddMessage}
        @export=${this.handleExport}
      ></seq-toolbar>
      <div class="main">
        <div class="canvas-area">
          <seq-canvas .mermaidCode=${this.mermaidCode}></seq-canvas>
        </div>
        <div class="editor-area">
          <seq-editor
            .value=${this.mermaidCode}
            @change=${this.handleEditorChange}
          ></seq-editor>
        </div>
      </div>
    `;
  }

  private handleEditorChange(e: CustomEvent<string>) {
    this.mermaidCode = e.detail;
  }

  private handleAddParticipant() {
    const id = generateId('P');
    const name = `Participant${++this.participantCounter}`;
    const lines = this.mermaidCode.split('\n');

    // Find last participant line or insert after sequenceDiagram
    let insertIndex = 0;
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].trim().startsWith('participant')) {
        insertIndex = i + 1;
      } else if (lines[i].trim() === 'sequenceDiagram' && insertIndex === 0) {
        insertIndex = i + 1;
      }
    }

    lines.splice(insertIndex, 0, `    participant ${id} as ${name}`);
    this.mermaidCode = lines.join('\n');
  }

  private handleAddMessage() {
    // Extract participants from code
    const participants = this.extractParticipants();

    if (participants.length < 2) {
      alert('Need at least 2 participants to add a message');
      return;
    }

    const from = participants[0];
    const to = participants[1];
    const lines = this.mermaidCode.split('\n');
    lines.push(`    ${from}->>${to}: Message`);
    this.mermaidCode = lines.join('\n');
  }

  private extractParticipants(): string[] {
    const regex = /participant\s+(\w+)/g;
    const participants: string[] = [];
    let match;
    while ((match = regex.exec(this.mermaidCode)) !== null) {
      participants.push(match[1]);
    }
    return participants;
  }

  private handleExport() {
    const canvas = this.shadowRoot?.querySelector('seq-canvas');
    const svgWrapper = canvas?.shadowRoot?.querySelector('.svg-wrapper');
    const svg = svgWrapper?.querySelector('svg');

    if (!svg) {
      alert('No diagram to export');
      return;
    }

    const svgData = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([svgData], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'sequence-diagram.svg';
    a.click();

    URL.revokeObjectURL(url);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'seq-app': SeqApp;
  }
}
