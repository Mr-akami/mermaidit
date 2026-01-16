import type {
  Participant,
  ParticipantId,
  Event,
  EventType,
  Block,
  BlockType,
  Diagram,
} from './types.js';
import {
  createParticipantId,
  createEventId,
  createBlockId,
} from './id.js';

export function createParticipant(name: string): Participant {
  return {
    id: createParticipantId(),
    name,
  };
}

export function createEvent(
  type: EventType,
  from: ParticipantId,
  to: ParticipantId,
  message: string
): Event {
  return {
    id: createEventId(),
    type,
    from,
    to,
    message,
  };
}

export function createBlock(
  type: BlockType,
  children: (Event | Block)[],
  label?: string
): Block {
  return {
    id: createBlockId(),
    type,
    label,
    children,
  };
}

export function createDiagram(
  participants: Participant[],
  children: (Event | Block)[]
): Diagram {
  return {
    participants,
    children,
  };
}
