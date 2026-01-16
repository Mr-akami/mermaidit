let counter = 0;

export function generateId(prefix = 'id'): string {
  return `${prefix}_${++counter}_${Date.now().toString(36)}`;
}

export function resetIdCounter(): void {
  counter = 0;
}
