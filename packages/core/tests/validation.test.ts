import { describe, it, expect, beforeEach } from 'vitest';
import {
  validateParticipant,
  validateEvent,
  validateBlock,
  validateDiagram,
} from '../src/validation.js';
import { resetIdCounter } from '../src/id.js';
import type {
  Participant,
  Event,
  Block,
  Diagram,
  ParticipantId,
  EventId,
  BlockId,
} from '../src/types.js';

describe('validateParticipant', () => {
  it('passes valid participant', () => {
    const p: Participant = { id: 'p_1' as ParticipantId, name: 'Alice' };
    const result = validateParticipant(p);
    expect(result.ok).toBe(true);
  });

  it('fails on empty name', () => {
    const p: Participant = { id: 'p_1' as ParticipantId, name: '' };
    const result = validateParticipant(p);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors[0].code).toBe('PARTICIPANT_NO_NAME');
    }
  });

  it('fails on missing id', () => {
    const p = { name: 'Alice' } as Participant;
    const result = validateParticipant(p);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors[0].code).toBe('PARTICIPANT_NO_ID');
    }
  });
});

describe('validateEvent', () => {
  const ids = new Set(['p_1', 'p_2'] as ParticipantId[]);

  it('passes valid event', () => {
    const e: Event = {
      id: 'e_1' as EventId,
      type: 'sync',
      from: 'p_1' as ParticipantId,
      to: 'p_2' as ParticipantId,
      message: 'hello',
    };
    const result = validateEvent(e, ids);
    expect(result.ok).toBe(true);
  });

  it('fails on unknown from participant', () => {
    const e: Event = {
      id: 'e_1' as EventId,
      type: 'sync',
      from: 'p_unknown' as ParticipantId,
      to: 'p_2' as ParticipantId,
      message: 'hello',
    };
    const result = validateEvent(e, ids);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors[0].code).toBe('EVENT_UNKNOWN_FROM');
    }
  });

  it('fails on unknown to participant', () => {
    const e: Event = {
      id: 'e_1' as EventId,
      type: 'sync',
      from: 'p_1' as ParticipantId,
      to: 'p_unknown' as ParticipantId,
      message: 'hello',
    };
    const result = validateEvent(e, ids);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors[0].code).toBe('EVENT_UNKNOWN_TO');
    }
  });

  it('fails on missing type', () => {
    const e = {
      id: 'e_1' as EventId,
      from: 'p_1' as ParticipantId,
      to: 'p_2' as ParticipantId,
      message: 'hello',
    } as Event;
    const result = validateEvent(e, ids);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors[0].code).toBe('EVENT_NO_TYPE');
    }
  });
});

describe('validateBlock', () => {
  const ids = new Set(['p_1', 'p_2'] as ParticipantId[]);

  it('passes valid block', () => {
    const b: Block = {
      id: 'b_1' as BlockId,
      type: 'loop',
      label: '3 times',
      children: [],
    };
    const result = validateBlock(b, ids);
    expect(result.ok).toBe(true);
  });

  it('passes block with nested events', () => {
    const b: Block = {
      id: 'b_1' as BlockId,
      type: 'opt',
      children: [
        {
          id: 'e_1' as EventId,
          type: 'sync',
          from: 'p_1' as ParticipantId,
          to: 'p_2' as ParticipantId,
          message: 'test',
        },
      ],
    };
    const result = validateBlock(b, ids);
    expect(result.ok).toBe(true);
  });

  it('fails on invalid nested event', () => {
    const b: Block = {
      id: 'b_1' as BlockId,
      type: 'opt',
      children: [
        {
          id: 'e_1' as EventId,
          type: 'sync',
          from: 'p_unknown' as ParticipantId,
          to: 'p_2' as ParticipantId,
          message: 'test',
        },
      ],
    };
    const result = validateBlock(b, ids);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors[0].path).toBe('children[0]');
    }
  });

  it('validates nested blocks', () => {
    const b: Block = {
      id: 'b_1' as BlockId,
      type: 'alt',
      children: [
        {
          id: 'b_2' as BlockId,
          type: 'opt',
          children: [
            {
              id: 'e_1' as EventId,
              type: 'sync',
              from: 'p_unknown' as ParticipantId,
              to: 'p_2' as ParticipantId,
              message: 'test',
            },
          ],
        },
      ],
    };
    const result = validateBlock(b, ids);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors[0].path).toBe('children[0].children[0]');
    }
  });
});

describe('validateDiagram', () => {
  beforeEach(() => {
    resetIdCounter();
  });

  it('passes valid diagram', () => {
    const d: Diagram = {
      participants: [
        { id: 'p_1' as ParticipantId, name: 'Alice' },
        { id: 'p_2' as ParticipantId, name: 'Bob' },
      ],
      children: [
        {
          id: 'e_1' as EventId,
          type: 'sync',
          from: 'p_1' as ParticipantId,
          to: 'p_2' as ParticipantId,
          message: 'hello',
        },
      ],
    };
    const result = validateDiagram(d);
    expect(result.ok).toBe(true);
  });

  it('fails on duplicate participant IDs', () => {
    const d: Diagram = {
      participants: [
        { id: 'p_1' as ParticipantId, name: 'Alice' },
        { id: 'p_1' as ParticipantId, name: 'Bob' },
      ],
      children: [],
    };
    const result = validateDiagram(d);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.some((e) => e.code === 'DUPLICATE_PARTICIPANT')).toBe(
        true
      );
    }
  });

  it('fails on event with unknown participant', () => {
    const d: Diagram = {
      participants: [{ id: 'p_1' as ParticipantId, name: 'Alice' }],
      children: [
        {
          id: 'e_1' as EventId,
          type: 'sync',
          from: 'p_1' as ParticipantId,
          to: 'p_unknown' as ParticipantId,
          message: 'hello',
        },
      ],
    };
    const result = validateDiagram(d);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors[0].code).toBe('EVENT_UNKNOWN_TO');
    }
  });
});
