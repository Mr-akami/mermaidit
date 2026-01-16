import type { MermaidDoc, FlowchartDoc, SequenceDiagramDoc, PatchOp, MermaidNode, MermaidEdge } from './types.js';

/** Compare two nodes for equality */
function nodesEqual(a: MermaidNode, b: MermaidNode): boolean {
  return a.id === b.id && a.label === b.label && a.shape === b.shape;
}

/** Compare two edges for equality */
function edgesEqual(a: MermaidEdge, b: MermaidEdge): boolean {
  return a.from === b.from && a.to === b.to && a.label === b.label && a.type === b.type && a.arrow === b.arrow;
}

/** Diff flowchart documents */
function diffFlowchart(oldDoc: FlowchartDoc, newDoc: FlowchartDoc): PatchOp[] {
  const ops: PatchOp[] = [];

  // Direction change
  if (oldDoc.direction !== newDoc.direction) {
    ops.push({ op: 'updateDirection', direction: newDoc.direction });
  }

  // Node changes
  const oldNodeIds = new Set(oldDoc.nodes.map(n => n.id));
  const newNodeIds = new Set(newDoc.nodes.map(n => n.id));

  // Removed nodes
  for (const node of oldDoc.nodes) {
    if (!newNodeIds.has(node.id)) {
      ops.push({ op: 'removeNode', id: node.id });
    }
  }

  // Added nodes
  for (const node of newDoc.nodes) {
    if (!oldNodeIds.has(node.id)) {
      ops.push({ op: 'addNode', node });
    }
  }

  // Updated nodes
  for (const newNode of newDoc.nodes) {
    const oldNode = oldDoc.nodes.find(n => n.id === newNode.id);
    if (oldNode && !nodesEqual(oldNode, newNode)) {
      const changes: Partial<MermaidNode> = {};
      if (oldNode.label !== newNode.label) changes.label = newNode.label;
      if (oldNode.shape !== newNode.shape) changes.shape = newNode.shape;
      ops.push({ op: 'updateNode', id: newNode.id, changes });
    }
  }

  // Edge changes
  const edgeKey = (e: MermaidEdge) => `${e.from}->${e.to}`;
  const oldEdgeMap = new Map(oldDoc.edges.map(e => [edgeKey(e), e]));
  const newEdgeMap = new Map(newDoc.edges.map(e => [edgeKey(e), e]));

  // Removed edges
  for (const edge of oldDoc.edges) {
    if (!newEdgeMap.has(edgeKey(edge))) {
      ops.push({ op: 'removeEdge', from: edge.from, to: edge.to });
    }
  }

  // Added edges
  for (const edge of newDoc.edges) {
    if (!oldEdgeMap.has(edgeKey(edge))) {
      ops.push({ op: 'addEdge', edge });
    }
  }

  // Updated edges
  for (const newEdge of newDoc.edges) {
    const oldEdge = oldEdgeMap.get(edgeKey(newEdge));
    if (oldEdge && !edgesEqual(oldEdge, newEdge)) {
      const changes: Partial<MermaidEdge> = {};
      if (oldEdge.label !== newEdge.label) changes.label = newEdge.label;
      if (oldEdge.type !== newEdge.type) changes.type = newEdge.type;
      if (oldEdge.arrow !== newEdge.arrow) changes.arrow = newEdge.arrow;
      ops.push({ op: 'updateEdge', from: newEdge.from, to: newEdge.to, changes });
    }
  }

  return ops;
}

/** Diff sequence diagram documents */
function diffSequenceDiagram(oldDoc: SequenceDiagramDoc, newDoc: SequenceDiagramDoc): PatchOp[] {
  const ops: PatchOp[] = [];

  // Participant changes
  const oldParticipantIds = new Set(oldDoc.participants.map(p => p.id));
  const newParticipantIds = new Set(newDoc.participants.map(p => p.id));

  // Removed participants
  for (const p of oldDoc.participants) {
    if (!newParticipantIds.has(p.id)) {
      ops.push({ op: 'removeParticipant', id: p.id });
    }
  }

  // Added participants
  for (const p of newDoc.participants) {
    if (!oldParticipantIds.has(p.id)) {
      ops.push({ op: 'addParticipant', participant: p });
    }
  }

  // Message changes - simple diff by comparing arrays
  const oldMsgs = oldDoc.messages;
  const newMsgs = newDoc.messages;

  // Find removed messages (in old but not in new at same position)
  for (let i = oldMsgs.length - 1; i >= 0; i--) {
    const oldMsg = oldMsgs[i];
    const matchIdx = newMsgs.findIndex(m =>
      m.from === oldMsg.from && m.to === oldMsg.to && m.label === oldMsg.label
    );
    if (matchIdx === -1) {
      ops.push({ op: 'removeMessage', index: i });
    }
  }

  // Find added messages
  for (let i = 0; i < newMsgs.length; i++) {
    const newMsg = newMsgs[i];
    const matchIdx = oldMsgs.findIndex(m =>
      m.from === newMsg.from && m.to === newMsg.to && m.label === newMsg.label
    );
    if (matchIdx === -1) {
      ops.push({ op: 'addMessage', message: newMsg, index: i });
    }
  }

  return ops;
}

/** Generate patch operations to transform old doc to new doc */
export function diffToPatch(oldDoc: MermaidDoc, newDoc: MermaidDoc): PatchOp[] {
  if (oldDoc.type !== newDoc.type) {
    throw new Error(`Cannot diff different diagram types: ${oldDoc.type} vs ${newDoc.type}`);
  }

  switch (oldDoc.type) {
    case 'flowchart':
      return diffFlowchart(oldDoc, newDoc as FlowchartDoc);
    case 'sequenceDiagram':
      return diffSequenceDiagram(oldDoc, newDoc as SequenceDiagramDoc);
    default:
      throw new Error(`Unsupported diagram type: ${(oldDoc as MermaidDoc).type}`);
  }
}
