/** Mermaid diagram types */
export type DiagramType = 'flowchart' | 'sequenceDiagram' | 'classDiagram' | 'stateDiagram' | 'erDiagram' | 'gantt' | 'pie' | 'mindmap';

/** Base node in diagram */
export interface MermaidNode {
  id: string;
  label?: string;
  shape?: 'rect' | 'round' | 'stadium' | 'cylinder' | 'circle' | 'diamond' | 'hexagon';
}

/** Edge between nodes */
export interface MermaidEdge {
  from: string;
  to: string;
  label?: string;
  type?: 'solid' | 'dotted' | 'thick';
  arrow?: 'normal' | 'open' | 'none';
}

/** Subgraph container */
export interface MermaidSubgraph {
  id: string;
  label?: string;
  nodes: string[];
}

/** Flowchart document */
export interface FlowchartDoc {
  type: 'flowchart';
  direction: 'TB' | 'TD' | 'BT' | 'RL' | 'LR';
  nodes: MermaidNode[];
  edges: MermaidEdge[];
  subgraphs?: MermaidSubgraph[];
}

/** Sequence diagram participant */
export interface SequenceParticipant {
  id: string;
  label?: string;
  type?: 'participant' | 'actor';
}

/** Sequence diagram message */
export interface SequenceMessage {
  from: string;
  to: string;
  label: string;
  type?: 'solid' | 'dotted';
  arrow?: 'normal' | 'open' | 'cross';
  activate?: boolean;
  deactivate?: boolean;
}

/** Sequence diagram document */
export interface SequenceDiagramDoc {
  type: 'sequenceDiagram';
  participants: SequenceParticipant[];
  messages: SequenceMessage[];
}

/** Union of all document types */
export type MermaidDoc = FlowchartDoc | SequenceDiagramDoc;

/** Patch operation types */
export type PatchOp =
  | { op: 'addNode'; node: MermaidNode }
  | { op: 'removeNode'; id: string }
  | { op: 'updateNode'; id: string; changes: Partial<MermaidNode> }
  | { op: 'addEdge'; edge: MermaidEdge }
  | { op: 'removeEdge'; from: string; to: string }
  | { op: 'updateEdge'; from: string; to: string; changes: Partial<MermaidEdge> }
  | { op: 'addParticipant'; participant: SequenceParticipant }
  | { op: 'removeParticipant'; id: string }
  | { op: 'addMessage'; message: SequenceMessage; index?: number }
  | { op: 'removeMessage'; index: number }
  | { op: 'updateDirection'; direction: FlowchartDoc['direction'] };
