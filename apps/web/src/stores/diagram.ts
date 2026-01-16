import { atom } from 'jotai';

export interface Participant {
  id: string;
  name: string;
  alias?: string;
}

export interface Message {
  id: string;
  from: string;
  to: string;
  text: string;
  type: 'solid' | 'dotted';
  arrow: 'arrow' | 'open';
}

export interface DiagramState {
  participants: Participant[];
  messages: Message[];
}

export const diagramAtom = atom<DiagramState>({
  participants: [],
  messages: [],
});

export const mermaidCodeAtom = atom<string>(`sequenceDiagram
    participant A as Alice
    participant B as Bob
    A->>B: Hello Bob
    B->>A: Hi Alice`);

export const selectedElementAtom = atom<string | null>(null);
