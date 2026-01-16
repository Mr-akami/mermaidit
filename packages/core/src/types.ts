export type ParticipantId = string & { readonly __brand: 'ParticipantId' };
export type EventId = string & { readonly __brand: 'EventId' };
export type BlockId = string & { readonly __brand: 'BlockId' };

export interface Participant {
  readonly id: ParticipantId;
  readonly name: string;
}

export type EventType =
  | 'sync'        // solid arrow: ->>
  | 'async'       // open arrow: -->>
  | 'reply'       // dashed: -->>
  | 'create'      // create participant
  | 'destroy';    // destroy participant

export interface Event {
  readonly id: EventId;
  readonly type: EventType;
  readonly from: ParticipantId;
  readonly to: ParticipantId;
  readonly message: string;
}

export type BlockType =
  | 'alt'         // alternative
  | 'opt'         // optional
  | 'loop'        // loop
  | 'par'         // parallel
  | 'critical'    // critical section
  | 'break';      // break

export interface Block {
  readonly id: BlockId;
  readonly type: BlockType;
  readonly label?: string;
  readonly children: ReadonlyArray<Event | Block>;
}

export interface Diagram {
  readonly participants: ReadonlyArray<Participant>;
  readonly children: ReadonlyArray<Event | Block>;
}

export function isEvent(node: Event | Block): node is Event {
  return 'from' in node && 'to' in node;
}

export function isBlock(node: Event | Block): node is Block {
  return 'children' in node;
}
