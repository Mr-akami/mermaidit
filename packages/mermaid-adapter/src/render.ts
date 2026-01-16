import type { MermaidDoc, FlowchartDoc, SequenceDiagramDoc, MermaidNode, MermaidEdge } from './types.js';

/** Render node shape syntax */
function renderNodeShape(node: MermaidNode): string {
  const label = node.label ?? node.id;
  switch (node.shape) {
    case 'round': return `${node.id}(${label})`;
    case 'stadium': return `${node.id}([${label}])`;
    case 'cylinder': return `${node.id}[(${label})]`;
    case 'circle': return `${node.id}((${label}))`;
    case 'diamond': return `${node.id}{${label}}`;
    case 'hexagon': return `${node.id}{{${label}}}`;
    case 'rect':
    default: return `${node.id}[${label}]`;
  }
}

/** Render edge arrow syntax */
function renderEdge(edge: MermaidEdge): string {
  let line = '--';
  if (edge.type === 'dotted') line = '-.';
  if (edge.type === 'thick') line = '==';

  let arrow = '>';
  if (edge.arrow === 'open') arrow = '>';
  if (edge.arrow === 'none') arrow = '';

  const endLine = edge.type === 'dotted' ? '.-' : edge.type === 'thick' ? '==' : '--';

  if (edge.label) {
    if (edge.type === 'dotted') return `${edge.from} -.${edge.label}.-> ${edge.to}`;
    if (edge.type === 'thick') return `${edge.from} ==${edge.label}==> ${edge.to}`;
    return `${edge.from} --${edge.label}--> ${edge.to}`;
  }

  if (edge.type === 'dotted') return `${edge.from} -.-> ${edge.to}`;
  if (edge.type === 'thick') return `${edge.from} ==> ${edge.to}`;
  if (edge.arrow === 'none') return `${edge.from} --- ${edge.to}`;
  return `${edge.from} --> ${edge.to}`;
}

/** Render flowchart doc to mermaid text */
function renderFlowchart(doc: FlowchartDoc): string {
  const lines: string[] = [];
  lines.push(`flowchart ${doc.direction}`);

  // Render subgraphs with their nodes
  const nodesInSubgraph = new Set<string>();
  if (doc.subgraphs) {
    for (const sg of doc.subgraphs) {
      lines.push(`  subgraph ${sg.id}${sg.label ? `[${sg.label}]` : ''}`);
      for (const nodeId of sg.nodes) {
        nodesInSubgraph.add(nodeId);
        const node = doc.nodes.find(n => n.id === nodeId);
        if (node) lines.push(`    ${renderNodeShape(node)}`);
      }
      lines.push('  end');
    }
  }

  // Render standalone nodes
  for (const node of doc.nodes) {
    if (!nodesInSubgraph.has(node.id)) {
      lines.push(`  ${renderNodeShape(node)}`);
    }
  }

  // Render edges
  for (const edge of doc.edges) {
    lines.push(`  ${renderEdge(edge)}`);
  }

  return lines.join('\n');
}

/** Render sequence diagram message arrow */
function renderSequenceArrow(msg: SequenceDiagramDoc['messages'][0]): string {
  let arrow = '->>';
  if (msg.type === 'dotted') arrow = '-->>';
  if (msg.arrow === 'open') arrow = msg.type === 'dotted' ? '-->' : '->';
  if (msg.arrow === 'cross') arrow = msg.type === 'dotted' ? '--x' : '-x';
  return arrow;
}

/** Render sequence diagram doc to mermaid text */
function renderSequenceDiagram(doc: SequenceDiagramDoc): string {
  const lines: string[] = [];
  lines.push('sequenceDiagram');

  // Render participants
  for (const p of doc.participants) {
    const type = p.type ?? 'participant';
    const label = p.label ? ` as ${p.label}` : '';
    lines.push(`  ${type} ${p.id}${label}`);
  }

  // Render messages
  for (const msg of doc.messages) {
    if (msg.activate) lines.push(`  activate ${msg.from}`);
    const arrow = renderSequenceArrow(msg);
    lines.push(`  ${msg.from}${arrow}${msg.to}: ${msg.label}`);
    if (msg.deactivate) lines.push(`  deactivate ${msg.from}`);
  }

  return lines.join('\n');
}

/** Render MermaidDoc to mermaid text string */
export function renderMermaid(doc: MermaidDoc): string {
  switch (doc.type) {
    case 'flowchart':
      return renderFlowchart(doc);
    case 'sequenceDiagram':
      return renderSequenceDiagram(doc);
    default:
      throw new Error(`Unsupported diagram type: ${(doc as MermaidDoc).type}`);
  }
}
