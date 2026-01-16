import type {
  Participant,
  Event,
  Block,
  Diagram,
  ParticipantId,
} from './types.js';
import { isEvent, isBlock } from './types.js';

export interface ValidationError {
  readonly code: string;
  readonly message: string;
  readonly path?: string;
}

export type ValidationResult =
  | { ok: true }
  | { ok: false; errors: ValidationError[] };

function err(code: string, message: string, path?: string): ValidationError {
  return { code, message, path };
}

export function validateParticipant(p: Participant): ValidationResult {
  const errors: ValidationError[] = [];

  if (!p.id) {
    errors.push(err('PARTICIPANT_NO_ID', 'Participant must have id'));
  }
  if (!p.name || p.name.trim() === '') {
    errors.push(err('PARTICIPANT_NO_NAME', 'Participant must have name'));
  }

  return errors.length ? { ok: false, errors } : { ok: true };
}

export function validateEvent(
  e: Event,
  participantIds: Set<ParticipantId>
): ValidationResult {
  const errors: ValidationError[] = [];

  if (!e.id) {
    errors.push(err('EVENT_NO_ID', 'Event must have id'));
  }
  if (!e.type) {
    errors.push(err('EVENT_NO_TYPE', 'Event must have type'));
  }
  if (!e.from) {
    errors.push(err('EVENT_NO_FROM', 'Event must have from'));
  } else if (!participantIds.has(e.from)) {
    errors.push(
      err('EVENT_UNKNOWN_FROM', `Unknown participant: ${e.from}`)
    );
  }
  if (!e.to) {
    errors.push(err('EVENT_NO_TO', 'Event must have to'));
  } else if (!participantIds.has(e.to)) {
    errors.push(err('EVENT_UNKNOWN_TO', `Unknown participant: ${e.to}`));
  }

  return errors.length ? { ok: false, errors } : { ok: true };
}

export function validateBlock(
  b: Block,
  participantIds: Set<ParticipantId>
): ValidationResult {
  const errors: ValidationError[] = [];

  if (!b.id) {
    errors.push(err('BLOCK_NO_ID', 'Block must have id'));
  }
  if (!b.type) {
    errors.push(err('BLOCK_NO_TYPE', 'Block must have type'));
  }
  if (!Array.isArray(b.children)) {
    errors.push(err('BLOCK_NO_CHILDREN', 'Block must have children array'));
  } else {
    for (let i = 0; i < b.children.length; i++) {
      const child = b.children[i];
      const result = isEvent(child)
        ? validateEvent(child, participantIds)
        : validateBlock(child, participantIds);
      if (!result.ok) {
        errors.push(
          ...result.errors.map((e) => ({
            ...e,
            path: `children[${i}]${e.path ? '.' + e.path : ''}`,
          }))
        );
      }
    }
  }

  return errors.length ? { ok: false, errors } : { ok: true };
}

export function validateDiagram(d: Diagram): ValidationResult {
  const errors: ValidationError[] = [];

  if (!Array.isArray(d.participants)) {
    errors.push(err('DIAGRAM_NO_PARTICIPANTS', 'Diagram must have participants'));
    return { ok: false, errors };
  }

  const participantIds = new Set<ParticipantId>();

  for (let i = 0; i < d.participants.length; i++) {
    const p = d.participants[i];
    const result = validateParticipant(p);
    if (!result.ok) {
      errors.push(
        ...result.errors.map((e) => ({
          ...e,
          path: `participants[${i}]`,
        }))
      );
    }
    if (participantIds.has(p.id)) {
      errors.push(
        err('DUPLICATE_PARTICIPANT', `Duplicate participant id: ${p.id}`)
      );
    }
    participantIds.add(p.id);
  }

  if (!Array.isArray(d.children)) {
    errors.push(err('DIAGRAM_NO_CHILDREN', 'Diagram must have children'));
  } else {
    for (let i = 0; i < d.children.length; i++) {
      const child = d.children[i];
      const result = isEvent(child)
        ? validateEvent(child, participantIds)
        : validateBlock(child, participantIds);
      if (!result.ok) {
        errors.push(
          ...result.errors.map((e) => ({
            ...e,
            path: `children[${i}]${e.path ? '.' + e.path : ''}`,
          }))
        );
      }
    }
  }

  return errors.length ? { ok: false, errors } : { ok: true };
}
