import { describe, it, expect } from 'vitest';
import { renderMermaid, parseMermaid, diffToPatch } from './index.js';
import type { FlowchartDoc, SequenceDiagramDoc } from './types.js';

describe('renderMermaid', () => {
  describe('flowchart', () => {
    it('renders basic flowchart', () => {
      const doc: FlowchartDoc = {
        type: 'flowchart',
        direction: 'TD',
        nodes: [
          { id: 'A', label: 'Start', shape: 'round' },
          { id: 'B', label: 'End', shape: 'rect' },
        ],
        edges: [{ from: 'A', to: 'B' }],
      };

      const result = renderMermaid(doc);
      expect(result).toContain('flowchart TD');
      expect(result).toContain('A(Start)');
      expect(result).toContain('B[End]');
      expect(result).toContain('A --> B');
    });

    it('renders node shapes', () => {
      const doc: FlowchartDoc = {
        type: 'flowchart',
        direction: 'LR',
        nodes: [
          { id: 'a', label: 'circle', shape: 'circle' },
          { id: 'b', label: 'diamond', shape: 'diamond' },
          { id: 'c', label: 'stadium', shape: 'stadium' },
          { id: 'd', label: 'cylinder', shape: 'cylinder' },
          { id: 'e', label: 'hexagon', shape: 'hexagon' },
        ],
        edges: [],
      };

      const result = renderMermaid(doc);
      expect(result).toContain('a((circle))');
      expect(result).toContain('b{diamond}');
      expect(result).toContain('c([stadium])');
      expect(result).toContain('d[(cylinder)]');
      expect(result).toContain('e{{hexagon}}');
    });

    it('renders edge types', () => {
      const doc: FlowchartDoc = {
        type: 'flowchart',
        direction: 'TD',
        nodes: [{ id: 'A' }, { id: 'B' }, { id: 'C' }, { id: 'D' }],
        edges: [
          { from: 'A', to: 'B', type: 'dotted' },
          { from: 'B', to: 'C', type: 'thick' },
          { from: 'C', to: 'D', label: 'yes' },
        ],
      };

      const result = renderMermaid(doc);
      expect(result).toContain('A -.-> B');
      expect(result).toContain('B ==> C');
      expect(result).toContain('C --yes--> D');
    });
  });

  describe('sequenceDiagram', () => {
    it('renders basic sequence diagram', () => {
      const doc: SequenceDiagramDoc = {
        type: 'sequenceDiagram',
        participants: [
          { id: 'Alice', type: 'participant' },
          { id: 'Bob', type: 'actor', label: 'Bob the Builder' },
        ],
        messages: [
          { from: 'Alice', to: 'Bob', label: 'Hello' },
          { from: 'Bob', to: 'Alice', label: 'Hi', type: 'dotted' },
        ],
      };

      const result = renderMermaid(doc);
      expect(result).toContain('sequenceDiagram');
      expect(result).toContain('participant Alice');
      expect(result).toContain('actor Bob as Bob the Builder');
      expect(result).toContain('Alice->>Bob: Hello');
      expect(result).toContain('Bob-->>Alice: Hi');
    });
  });
});

describe('parseMermaid', () => {
  describe('flowchart', () => {
    it('parses basic flowchart', () => {
      const text = `flowchart TD
  A[Start]
  B[End]
  A --> B`;

      const doc = parseMermaid(text) as FlowchartDoc;
      expect(doc.type).toBe('flowchart');
      expect(doc.direction).toBe('TD');
      expect(doc.nodes).toHaveLength(2);
      expect(doc.nodes[0]).toEqual({ id: 'A', label: 'Start', shape: 'rect' });
      expect(doc.edges).toHaveLength(1);
      expect(doc.edges[0]).toMatchObject({ from: 'A', to: 'B' });
    });

    it('parses node shapes', () => {
      const text = `flowchart LR
  a((circle))
  b{diamond}
  c([stadium])`;

      const doc = parseMermaid(text) as FlowchartDoc;
      expect(doc.nodes).toContainEqual({ id: 'a', label: 'circle', shape: 'circle' });
      expect(doc.nodes).toContainEqual({ id: 'b', label: 'diamond', shape: 'diamond' });
      expect(doc.nodes).toContainEqual({ id: 'c', label: 'stadium', shape: 'stadium' });
    });

    it('parses edge types', () => {
      const text = `flowchart TD
  A -.-> B
  B ==> C
  C --yes--> D`;

      const doc = parseMermaid(text) as FlowchartDoc;
      expect(doc.edges).toContainEqual(expect.objectContaining({ from: 'A', to: 'B', type: 'dotted' }));
      expect(doc.edges).toContainEqual(expect.objectContaining({ from: 'B', to: 'C', type: 'thick' }));
      expect(doc.edges).toContainEqual(expect.objectContaining({ from: 'C', to: 'D', label: 'yes' }));
    });

    it('creates implicit nodes from edges', () => {
      const text = `flowchart TD
  X --> Y`;

      const doc = parseMermaid(text) as FlowchartDoc;
      expect(doc.nodes).toContainEqual({ id: 'X' });
      expect(doc.nodes).toContainEqual({ id: 'Y' });
    });
  });

  describe('sequenceDiagram', () => {
    it('parses basic sequence diagram', () => {
      const text = `sequenceDiagram
  participant Alice
  actor Bob as Bob Builder
  Alice->>Bob: Hello
  Bob-->>Alice: Hi`;

      const doc = parseMermaid(text) as SequenceDiagramDoc;
      expect(doc.type).toBe('sequenceDiagram');
      expect(doc.participants).toHaveLength(2);
      expect(doc.participants[0]).toEqual({ id: 'Alice', type: 'participant', label: undefined });
      expect(doc.participants[1]).toEqual({ id: 'Bob', type: 'actor', label: 'Bob Builder' });
      expect(doc.messages).toHaveLength(2);
      expect(doc.messages[0]).toMatchObject({ from: 'Alice', to: 'Bob', label: 'Hello' });
    });

    it('creates implicit participants', () => {
      const text = `sequenceDiagram
  Client->>Server: request`;

      const doc = parseMermaid(text) as SequenceDiagramDoc;
      expect(doc.participants).toContainEqual({ id: 'Client' });
      expect(doc.participants).toContainEqual({ id: 'Server' });
    });
  });

  it('throws on unsupported diagram type', () => {
    expect(() => parseMermaid('pie title Pets')).toThrow();
  });
});

describe('diffToPatch', () => {
  describe('flowchart', () => {
    it('detects added node', () => {
      const oldDoc: FlowchartDoc = {
        type: 'flowchart',
        direction: 'TD',
        nodes: [{ id: 'A' }],
        edges: [],
      };
      const newDoc: FlowchartDoc = {
        type: 'flowchart',
        direction: 'TD',
        nodes: [{ id: 'A' }, { id: 'B', label: 'New' }],
        edges: [],
      };

      const ops = diffToPatch(oldDoc, newDoc);
      expect(ops).toContainEqual({ op: 'addNode', node: { id: 'B', label: 'New' } });
    });

    it('detects removed node', () => {
      const oldDoc: FlowchartDoc = {
        type: 'flowchart',
        direction: 'TD',
        nodes: [{ id: 'A' }, { id: 'B' }],
        edges: [],
      };
      const newDoc: FlowchartDoc = {
        type: 'flowchart',
        direction: 'TD',
        nodes: [{ id: 'A' }],
        edges: [],
      };

      const ops = diffToPatch(oldDoc, newDoc);
      expect(ops).toContainEqual({ op: 'removeNode', id: 'B' });
    });

    it('detects updated node', () => {
      const oldDoc: FlowchartDoc = {
        type: 'flowchart',
        direction: 'TD',
        nodes: [{ id: 'A', label: 'Old' }],
        edges: [],
      };
      const newDoc: FlowchartDoc = {
        type: 'flowchart',
        direction: 'TD',
        nodes: [{ id: 'A', label: 'New', shape: 'circle' }],
        edges: [],
      };

      const ops = diffToPatch(oldDoc, newDoc);
      expect(ops).toContainEqual({
        op: 'updateNode',
        id: 'A',
        changes: { label: 'New', shape: 'circle' },
      });
    });

    it('detects direction change', () => {
      const oldDoc: FlowchartDoc = {
        type: 'flowchart',
        direction: 'TD',
        nodes: [],
        edges: [],
      };
      const newDoc: FlowchartDoc = {
        type: 'flowchart',
        direction: 'LR',
        nodes: [],
        edges: [],
      };

      const ops = diffToPatch(oldDoc, newDoc);
      expect(ops).toContainEqual({ op: 'updateDirection', direction: 'LR' });
    });

    it('detects edge changes', () => {
      const oldDoc: FlowchartDoc = {
        type: 'flowchart',
        direction: 'TD',
        nodes: [{ id: 'A' }, { id: 'B' }, { id: 'C' }],
        edges: [{ from: 'A', to: 'B' }],
      };
      const newDoc: FlowchartDoc = {
        type: 'flowchart',
        direction: 'TD',
        nodes: [{ id: 'A' }, { id: 'B' }, { id: 'C' }],
        edges: [{ from: 'B', to: 'C' }],
      };

      const ops = diffToPatch(oldDoc, newDoc);
      expect(ops).toContainEqual({ op: 'removeEdge', from: 'A', to: 'B' });
      expect(ops).toContainEqual({ op: 'addEdge', edge: { from: 'B', to: 'C' } });
    });
  });

  describe('sequenceDiagram', () => {
    it('detects added participant', () => {
      const oldDoc: SequenceDiagramDoc = {
        type: 'sequenceDiagram',
        participants: [{ id: 'A' }],
        messages: [],
      };
      const newDoc: SequenceDiagramDoc = {
        type: 'sequenceDiagram',
        participants: [{ id: 'A' }, { id: 'B' }],
        messages: [],
      };

      const ops = diffToPatch(oldDoc, newDoc);
      expect(ops).toContainEqual({ op: 'addParticipant', participant: { id: 'B' } });
    });

    it('detects message changes', () => {
      const oldDoc: SequenceDiagramDoc = {
        type: 'sequenceDiagram',
        participants: [{ id: 'A' }, { id: 'B' }],
        messages: [{ from: 'A', to: 'B', label: 'hello' }],
      };
      const newDoc: SequenceDiagramDoc = {
        type: 'sequenceDiagram',
        participants: [{ id: 'A' }, { id: 'B' }],
        messages: [{ from: 'B', to: 'A', label: 'response' }],
      };

      const ops = diffToPatch(oldDoc, newDoc);
      expect(ops).toContainEqual({ op: 'removeMessage', index: 0 });
      expect(ops).toContainEqual(expect.objectContaining({ op: 'addMessage' }));
    });
  });

  it('throws on different diagram types', () => {
    const flowchart: FlowchartDoc = { type: 'flowchart', direction: 'TD', nodes: [], edges: [] };
    const sequence: SequenceDiagramDoc = { type: 'sequenceDiagram', participants: [], messages: [] };

    expect(() => diffToPatch(flowchart, sequence)).toThrow();
  });
});

describe('roundtrip', () => {
  it('flowchart parse -> render -> parse', () => {
    const original = `flowchart TD
  A[Start]
  B((Process))
  C{Decision}
  A --> B
  B --> C`;

    const doc1 = parseMermaid(original);
    const rendered = renderMermaid(doc1);
    const doc2 = parseMermaid(rendered);

    expect(doc1).toEqual(doc2);
  });

  it('sequence diagram parse -> render -> parse', () => {
    const original = `sequenceDiagram
  participant Alice
  participant Bob
  Alice->>Bob: Hello
  Bob-->>Alice: Hi`;

    const doc1 = parseMermaid(original);
    const rendered = renderMermaid(doc1);
    const doc2 = parseMermaid(rendered);

    // Compare essential structure
    expect(doc1.type).toEqual(doc2.type);
    expect((doc1 as SequenceDiagramDoc).participants.length).toEqual(
      (doc2 as SequenceDiagramDoc).participants.length
    );
    expect((doc1 as SequenceDiagramDoc).messages.length).toEqual(
      (doc2 as SequenceDiagramDoc).messages.length
    );
  });
});
