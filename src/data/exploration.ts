import { COLLECTIONS } from '@/data/cards';
import { EVENTS } from '@/data/eventos';
import { PEOPLE } from '@/data/personajes';
import { PLACES } from '@/data/lugares';
import type { Card } from '@/types/game';

export const EXPLORATION_TABS = ['Lugares', 'Personajes', 'Eventos'] as const;
export type EntityKind = 'Lugares' | 'Personajes' | 'Eventos';
export interface ExplorationEntity {
  id: string; kind: EntityKind; name: string; description: string; sourceIds: string[];
  year?: string; province?: string; latitude?: number | null; longitude?: number | null;
}
export const ENTITIES: ExplorationEntity[] = [
  ...PLACES.map(p => ({ ...p, kind: 'Lugares' as const })),
  ...PEOPLE.map(p => ({ ...p, kind: 'Personajes' as const })),
  ...EVENTS.map(e => ({ ...e, name: e.title, kind: 'Eventos' as const })),
];
export const ALL_CARDS = COLLECTIONS.flatMap(c => c.cards);
export function entityIds(card: Card): string[] {
  return [...card.relatedPlaces, ...card.relatedPeople, ...card.relatedEvents];
}
export function explorationCards(collectionId?: string): Card[] {
  return COLLECTIONS.find(c => c.id === collectionId)?.cards ?? ALL_CARDS;
}
export function relatedCards(entityId: string, cards: Card[]): Card[] {
  return cards.filter(c => entityIds(c).includes(entityId));
}
export function relatedEntities(cards: Card[], excludeId?: string): ExplorationEntity[] {
  const ids = new Set(cards.flatMap(entityIds));
  return ENTITIES.filter(e => e.id !== excludeId && ids.has(e.id));
}
