import { describe, it, expect, beforeEach } from 'vitest';
import { generateId, resetIdCounter } from './id';

describe('generateId', () => {
  beforeEach(() => {
    resetIdCounter();
  });

  it('generates unique ids', () => {
    const id1 = generateId();
    const id2 = generateId();
    expect(id1).not.toBe(id2);
  });

  it('uses prefix', () => {
    const id = generateId('participant');
    expect(id.startsWith('participant_')).toBe(true);
  });

  it('increments counter', () => {
    const id1 = generateId('test');
    const id2 = generateId('test');
    expect(id1).toContain('_1_');
    expect(id2).toContain('_2_');
  });
});
