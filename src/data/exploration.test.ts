import { expect, it } from 'vitest';
import { ENTITIES, explorationCards, relatedCards, relatedEntities } from './exploration';
it('filtra fichas por colección sin mezclar partidas', () => {
  expect(explorationCards('revolucion')).toHaveLength(10);
  expect(explorationCards('invasiones').map(c => c.id)).toEqual(['MYT-011']);
});
it('navega solo relaciones explícitas de las fichas existentes', () => {
  const cards = relatedCards('EVT-017', explorationCards('invasiones'));
  expect(cards.map(c => c.id)).toEqual(['MYT-011']);
  expect(relatedEntities(cards, 'EVT-017').map(e => e.id).sort()).toEqual(['PER-008', 'PER-017', 'PLC-001']);
  expect(relatedCards('EVT-017', explorationCards('revolucion'))).toHaveLength(0);
  expect(ENTITIES.find(e => e.id === 'PLC-001')?.latitude).toBeNull();
});
