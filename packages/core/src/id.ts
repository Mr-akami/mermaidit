import type { ParticipantId, EventId, BlockId } from './types.js';

let counter = 0;

function generateId(prefix: string): string {
  return `${prefix}_${++counter}`;
}

export function createParticipantId(): ParticipantId {
  return generateId('p') as ParticipantId;
}

export function createEventId(): EventId {
  return generateId('e') as EventId;
}

export function createBlockId(): BlockId {
  return generateId('b') as BlockId;
}

export function resetIdCounter(): void {
  counter = 0;
}
