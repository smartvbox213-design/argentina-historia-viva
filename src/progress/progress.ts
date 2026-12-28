import { z } from 'zod';
import { COLLECTIONS } from '@/data/cards';
import { summarize } from '@/game/scoring';
import type { Card, CardResult, Summary } from '@/types/game';

export const PROGRESS_KEY = 'argentina-historia-progreso-v1';
const resultSchema = z.object({
  cardId: z.string(), selected: z.enum(['VERDADERO', 'FALSO', 'PARCIALMENTE CIERTO', 'NECESITA CONTEXTO']).nullable(),
  outcome: z.enum(['CORRECTO', 'INCORRECTO', 'RESPUESTA PARCIAL', 'SIN RESPUESTA']),
  points: z.number().int().min(0).max(2), xp: z.number().int().min(10).max(20),
  sourceConsulted: z.boolean(), streakAfter: z.number().int().nonnegative(),
});
const matchSchema = z.object({ id: z.string().min(1), collectionId: z.string(), results: z.array(resultSchema) });
const progressSchema = z.object({ version: z.literal(1), matches: z.array(matchSchema), answeredIds: z.array(z.string()) });
export type SavedMatch = z.infer<typeof matchSchema>;
export type Progress = z.infer<typeof progressSchema>;
export const emptyProgress = (): Progress => ({ version: 1, matches: [], answeredIds: [] });
const allCards = COLLECTIONS.flatMap(c => c.cards);

export function parseProgress(raw: string | null): Progress {
  if (!raw) return emptyProgress();
  try {
    const parsed = progressSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return emptyProgress();
    const data = parsed.data;
    const ids = new Set<string>();
    for (const match of data.matches) {
      const collection = COLLECTIONS.find(c => c.id === match.collectionId);
      if (!collection || ids.has(match.id) || match.results.length !== collection.cards.length ||
        match.results.some((r, i) => r.cardId !== collection.cards[i]?.id)) return emptyProgress();
      ids.add(match.id);
    }
    if (data.answeredIds.some(id => !allCards.some(c => c.id === id))) return emptyProgress();
    return { ...data, answeredIds: [...new Set(data.answeredIds)] };
  } catch { return emptyProgress(); }
}

export function markAnswered(progress: Progress, cardId: string): Progress {
  if (progress.answeredIds.includes(cardId) || !allCards.some(c => c.id === cardId)) return progress;
  return { ...progress, answeredIds: [...progress.answeredIds, cardId] };
}

export function recordMatch(progress: Progress, match: SavedMatch): Progress {
  if (progress.matches.some(m => m.id === match.id)) return progress;
  const collection = COLLECTIONS.find(c => c.id === match.collectionId);
  if (!collection || match.results.length !== collection.cards.length ||
    match.results.some((r, i) => r.cardId !== collection.cards[i]?.id)) return progress;
  return { ...progress, matches: [...progress.matches, match], answeredIds: [...new Set([
    ...progress.answeredIds, ...match.results.filter(r => r.selected !== null).map(r => r.cardId),
  ])] };
}

export function canRevealCard(progress: Progress, card: Card): boolean {
  return progress.answeredIds.includes(card.id);
}

const ranks: Summary['rank'][] = ['Explorador', 'Investigador', 'Historiador'];
export function progressStats(progress: Progress) {
  const results: CardResult[] = progress.matches.flatMap(m => m.results);
  const summaries = progress.matches.map(m => summarize(m.results, m.results.length));
  const correct = results.filter(r => r.outcome === 'CORRECTO').length;
  const partial = results.filter(r => r.outcome === 'RESPUESTA PARCIAL').length;
  return {
    xp: summaries.reduce((sum, s) => sum + s.totalXp, 0), matches: progress.matches.length,
    bestStreak: Math.max(0, ...summaries.map(s => s.bestStreak)),
    accuracy: results.length ? Math.round((correct + partial * 0.5) / results.length * 100) : 0,
    rank: summaries.length ? ranks[Math.max(...summaries.map(s => ranks.indexOf(s.rank)))]! : null,
    collections: COLLECTIONS.map(c => ({
      collection: c,
      bestPoints: Math.max(0, ...progress.matches.filter(m => m.collectionId === c.id).map(m => summarize(m.results, c.cards.length).totalPoints)),
      answered: c.cards.filter(card => progress.answeredIds.includes(card.id)).length,
      discovered: progress.matches.some(m => m.collectionId === c.id),
    })),
  };
}
