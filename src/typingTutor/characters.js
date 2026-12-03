const dashCharacters = new Set(['–', '—']);

export function matchesTypedCharacter(typed, expected) {
  return typed === expected || (typed === '-' && dashCharacters.has(expected));
}

export function storeTypedCharacter(typed, expected) {
  return typed === '-' && dashCharacters.has(expected) ? expected : typed;
}
