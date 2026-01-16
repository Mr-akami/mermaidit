import type { MermaidDoc, FlowchartDoc, SequenceDiagramDoc, MermaidNode, MermaidEdge, SequenceParticipant, SequenceMessage } from './types.js';

/** Parse node definition and extract id, label, shape */
function parseNode(text: string): MermaidNode | null {
  // Match various node shapes
  const patterns: Array<{ regex: RegExp; shape: MermaidNode['shape'] }> = [
    { regex: /^(\w+)\(\((.+)\)\)$/, shape: 'circle' },
    { regex: /^(\w+)\(\[(.+)\]\)$/, shape: 'stadium' },
    { regex: /^(\w+)\[\((.+)\)\]$/, shape: 'cylinder' },
    { regex: /^(\w+)\{\{(.+)\}\}$/, shape: 'hexagon' },
    { regex: /^(\w+)\{(.+)\}$/, shape: 'diamond' },
    { regex: /^(\w+)\((.+)\)$/, shape: 'round' },
    { regex: /^(\w+)\[(.+)\]$/, shape: 'rect' },
  ];

  for (const { regex, shape } of patterns) {
    const match = text.match(regex);
    if (match) {
      return { id: match[1], label: match[2], shape };
    }
  }

  // Plain id
  const plainMatch = text.match(/^(\w+)$/);
  if (plainMatch) {
    return { id: plainMatch[1] };
  }

  return null;
}

/** Parse edge and extract from, to, label, type, arrow */
function parseEdge(text: string): MermaidEdge | null {
  // Patterns for edges with labels
  const labelPatterns = [
    { regex: /^(\w+)\s*-\.(.+)\.->\s*(\w+)$/, type: 'dotted' as const },
    { regex: /^(\w+)\s*==(.+)==>\s*(\w+)$/, type: 'thick' as const },
    { regex: /^(\w+)\s*--(.+)-->\s*(\w+)$/, type: 'solid' as const },
  ];

  for (const { regex, type } of labelPatterns) {
    const match = text.match(regex);
    if (match) {
      return { from: match[1], to: match[3], label: match[2], type };
    }
  }

  // Patterns for edges without labels
  const noLabelPatterns = [
    { regex: /^(\w+)\s*-\.->\s*(\w+)$/, type: 'dotted' as const, arrow: 'normal' as const },
    { regex: /^(\w+)\s*==>\s*(\w+)$/, type: 'thick' as const, arrow: 'normal' as const },
    { regex: /^(\w+)\s*---\s*(\w+)$/, type: 'solid' as const, arrow: 'none' as const },
    { regex: /^(\w+)\s*-->\s*(\w+)$/, type: 'solid' as const, arrow: 'normal' as const },
  ];

  for (const { regex, type, arrow } of noLabelPatterns) {
    const match = text.match(regex);
    if (match) {
      return { from: match[1], to: match[2], type, arrow };
    }
  }

  return null;
}

/** Parse flowchart text */
function parseFlowchart(lines: string[], direction: FlowchartDoc['direction']): FlowchartDoc {
  const nodes: MermaidNode[] = [];
  const edges: MermaidEdge[] = [];
  const nodeIds = new Set<string>();

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('%%')) continue;

    // Try to parse as edge first
    const edge = parseEdge(line);
    if (edge) {
      edges.push(edge);
      // Add implicit nodes
      if (!nodeIds.has(edge.from)) {
        nodeIds.add(edge.from);
        nodes.push({ id: edge.from });
      }
      if (!nodeIds.has(edge.to)) {
        nodeIds.add(edge.to);
        nodes.push({ id: edge.to });
      }
      continue;
    }

    // Try to parse as node definition
    const node = parseNode(line);
    if (node && !nodeIds.has(node.id)) {
      nodeIds.add(node.id);
      nodes.push(node);
    } else if (node && nodeIds.has(node.id)) {
      // Update existing node with label/shape
      const existing = nodes.find(n => n.id === node.id);
      if (existing) {
        if (node.label) existing.label = node.label;
        if (node.shape) existing.shape = node.shape;
      }
    }
  }

  return { type: 'flowchart', direction, nodes, edges };
}

/** Parse sequence diagram text */
function parseSequenceDiagram(lines: string[]): SequenceDiagramDoc {
  const participants: SequenceParticipant[] = [];
  const messages: SequenceMessage[] = [];
  const participantIds = new Set<string>();

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('%%')) continue;

    // Parse participant/actor
    const participantMatch = line.match(/^(participant|actor)\s+(\w+)(?:\s+as\s+(.+))?$/);
    if (participantMatch) {
      const id = participantMatch[2];
      if (!participantIds.has(id)) {
        participantIds.add(id);
        participants.push({
          id,
          type: participantMatch[1] as 'participant' | 'actor',
          label: participantMatch[3],
        });
      }
      continue;
    }

    // Parse message
    const msgPatterns = [
      { regex: /^(\w+)\s*-->>(\w+):\s*(.+)$/, type: 'dotted' as const, arrow: 'normal' as const },
      { regex: /^(\w+)\s*->>(\w+):\s*(.+)$/, type: 'solid' as const, arrow: 'normal' as const },
      { regex: /^(\w+)\s*-->(\w+):\s*(.+)$/, type: 'dotted' as const, arrow: 'open' as const },
      { regex: /^(\w+)\s*->(\w+):\s*(.+)$/, type: 'solid' as const, arrow: 'open' as const },
      { regex: /^(\w+)\s*--x(\w+):\s*(.+)$/, type: 'dotted' as const, arrow: 'cross' as const },
      { regex: /^(\w+)\s*-x(\w+):\s*(.+)$/, type: 'solid' as const, arrow: 'cross' as const },
    ];

    for (const { regex, type, arrow } of msgPatterns) {
      const match = line.match(regex);
      if (match) {
        const from = match[1];
        const to = match[2];

        // Add implicit participants
        if (!participantIds.has(from)) {
          participantIds.add(from);
          participants.push({ id: from });
        }
        if (!participantIds.has(to)) {
          participantIds.add(to);
          participants.push({ id: to });
        }

        messages.push({ from, to, label: match[3], type, arrow });
        break;
      }
    }
  }

  return { type: 'sequenceDiagram', participants, messages };
}

/** Parse mermaid text string to MermaidDoc */
export function parseMermaid(text: string): MermaidDoc {
  const lines = text.split('\n');
  const firstLine = lines[0]?.trim() ?? '';

  // Detect flowchart
  const flowchartMatch = firstLine.match(/^flowchart\s+(TB|TD|BT|RL|LR)$/);
  if (flowchartMatch) {
    return parseFlowchart(lines.slice(1), flowchartMatch[1] as FlowchartDoc['direction']);
  }

  // Detect graph (alias for flowchart)
  const graphMatch = firstLine.match(/^graph\s+(TB|TD|BT|RL|LR)$/);
  if (graphMatch) {
    return parseFlowchart(lines.slice(1), graphMatch[1] as FlowchartDoc['direction']);
  }

  // Detect sequence diagram
  if (firstLine === 'sequenceDiagram') {
    return parseSequenceDiagram(lines.slice(1));
  }

  throw new Error(`Unsupported or invalid mermaid syntax: ${firstLine}`);
}
