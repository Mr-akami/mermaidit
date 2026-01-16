import { describe, it, expect } from 'vitest';
import { isEvent, isBlock } from '../src/types.js';
import type { Event, Block, ParticipantId, EventId, BlockId } from '../src/types.js';

describe('isEvent', () => {
  it('returns true for Event', () => {
    const event: Event = {
      id: 'e_1' as EventId,
      type: 'sync',
      from: 'p_1' as ParticipantId,
      to: 'p_2' as ParticipantId,
      message: 'hello',
    };
    expect(isEvent(event)).toBe(true);
  });

  it('returns false for Block', () => {
    const block: Block = {
      id: 'b_1' as BlockId,
      type: 'loop',
      children: [],
    };
    expect(isEvent(block)).toBe(false);
  });
});

describe('isBlock', () => {
  it('returns true for Block', () => {
    const block: Block = {
      id: 'b_1' as BlockId,
      type: 'alt',
      children: [],
    };
    expect(isBlock(block)).toBe(true);
  });

  it('returns false for Event', () => {
    const event: Event = {
      id: 'e_1' as EventId,
      type: 'async',
      from: 'p_1' as ParticipantId,
      to: 'p_2' as ParticipantId,
      message: 'test',
    };
    expect(isBlock(event)).toBe(false);
  });
});
