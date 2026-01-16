import { describe, it, expect, beforeEach } from 'vitest';
import {
  createParticipant,
  createEvent,
  createBlock,
  createDiagram,
} from '../src/builders.js';
import { resetIdCounter } from '../src/id.js';
import { validateDiagram } from '../src/validation.js';

describe('createParticipant', () => {
  beforeEach(() => {
    resetIdCounter();
  });

  it('creates participant with name and ID', () => {
    const p = createParticipant('Alice');
    expect(p.name).toBe('Alice');
    expect(p.id).toBe('p_1');
  });
});

describe('createEvent', () => {
  beforeEach(() => {
    resetIdCounter();
  });

  it('creates event with all properties', () => {
    const alice = createParticipant('Alice');
    const bob = createParticipant('Bob');
    const e = createEvent('sync', alice.id, bob.id, 'hello');

    expect(e.type).toBe('sync');
    expect(e.from).toBe(alice.id);
    expect(e.to).toBe(bob.id);
    expect(e.message).toBe('hello');
    expect(e.id).toBe('e_3');
  });
});

describe('createBlock', () => {
  beforeEach(() => {
    resetIdCounter();
  });

  it('creates block with type and children', () => {
    const alice = createParticipant('Alice');
    const bob = createParticipant('Bob');
    const e = createEvent('sync', alice.id, bob.id, 'hello');
    const b = createBlock('loop', [e], '3 times');

    expect(b.type).toBe('loop');
    expect(b.label).toBe('3 times');
    expect(b.children).toHaveLength(1);
    expect(b.id).toBe('b_4');
  });

  it('creates block without label', () => {
    const b = createBlock('opt', []);
    expect(b.label).toBeUndefined();
  });
});

describe('createDiagram', () => {
  beforeEach(() => {
    resetIdCounter();
  });

  it('creates valid diagram', () => {
    const alice = createParticipant('Alice');
    const bob = createParticipant('Bob');
    const e = createEvent('sync', alice.id, bob.id, 'hello');
    const d = createDiagram([alice, bob], [e]);

    expect(d.participants).toHaveLength(2);
    expect(d.children).toHaveLength(1);

    const result = validateDiagram(d);
    expect(result.ok).toBe(true);
  });

  it('creates diagram with nested blocks', () => {
    const alice = createParticipant('Alice');
    const bob = createParticipant('Bob');
    const e1 = createEvent('sync', alice.id, bob.id, 'request');
    const e2 = createEvent('reply', bob.id, alice.id, 'response');
    const loop = createBlock('loop', [e1, e2], '3 times');
    const d = createDiagram([alice, bob], [loop]);

    expect(d.children).toHaveLength(1);
    const result = validateDiagram(d);
    expect(result.ok).toBe(true);
  });
});
