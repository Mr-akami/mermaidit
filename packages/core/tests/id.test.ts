import { describe, it, expect, beforeEach } from 'vitest';
import {
  createParticipantId,
  createEventId,
  createBlockId,
  resetIdCounter,
} from '../src/id.js';

describe('ID generation', () => {
  beforeEach(() => {
    resetIdCounter();
  });

  it('creates participant IDs with p_ prefix', () => {
    const id = createParticipantId();
    expect(id).toBe('p_1');
  });

  it('creates event IDs with e_ prefix', () => {
    const id = createEventId();
    expect(id).toBe('e_1');
  });

  it('creates block IDs with b_ prefix', () => {
    const id = createBlockId();
    expect(id).toBe('b_1');
  });

  it('increments counter across different types', () => {
    const p1 = createParticipantId();
    const e1 = createEventId();
    const b1 = createBlockId();
    const p2 = createParticipantId();

    expect(p1).toBe('p_1');
    expect(e1).toBe('e_2');
    expect(b1).toBe('b_3');
    expect(p2).toBe('p_4');
  });

  it('resets counter', () => {
    createParticipantId();
    createParticipantId();
    resetIdCounter();
    const id = createParticipantId();
    expect(id).toBe('p_1');
  });
});
