import { describe, expect, it } from 'vitest';
import { COLLECTIONS } from '@/data/cards';
import { evaluate, pointsFor, xpFor } from '@/game/scoring';
import { canRevealCard, emptyProgress, markAnswered, parseProgress, progressStats, recordMatch, type SavedMatch } from './progress';

function match(collectionId: string, id: string, correct = true, sourceConsulted = false): SavedMatch {
  const collection = COLLECTIONS.find(c => c.id === collectionId)!;
  return { id, collectionId, results: collection.cards.map((c, i) => {
    const selected = correct ? c.correctAnswer : null;
    const outcome = evaluate(selected, c.correctAnswer);
    return { cardId: c.id, selected, outcome, points: pointsFor(outcome), xp: xpFor(outcome, sourceConsulted), sourceConsulted, streakAfter: correct ? i + 1 : 0 };
  }) };
}
describe('progreso local', () => {
  it('empieza de cero sin datos', () => expect(parseProgress(null)).toEqual(emptyProgress()));
  it.each(['{', 'null', '{"version":2}', '{"version":1,"matches":[],"answeredIds":[1]}'])('tolera datos dañados: %s', raw => expect(parseProgress(raw)).toEqual(emptyProgress()));
  it('tolera colecciones y fichas desconocidas', () => {
    expect(parseProgress(JSON.stringify({ ...emptyProgress(), answeredIds: ['NO-EXISTE'] }))).toEqual(emptyProgress());
    expect(parseProgress(JSON.stringify({ ...emptyProgress(), matches: [{ ...match('invasiones','x'), collectionId: 'otra' }] }))).toEqual(emptyProgress());
  });
  it('registra una sola vez cada partida, incluso al volver a resultados', () => {
    const m = match('invasiones', 'unica');
    const p = recordMatch(emptyProgress(), m);
    expect(recordMatch(p, m)).toBe(p);
    expect(progressStats(p).matches).toBe(1);
  });
  it('no registra una partida incompleta', () => {
    const p = emptyProgress();
    expect(recordMatch(p, { id: 'incompleta', collectionId: 'revolucion', results: [] })).toBe(p);
  });
  it('acumula XP sin modificar los bonus existentes', () => {
    let p = recordMatch(emptyProgress(), match('revolucion', 'r', true, true));
    p = recordMatch(p, match('invasiones', 'i', true, true));
    const stats = progressStats(p);
    expect(stats.xp).toBe(290); // 10*20+35 y 1*20+35: reglas originales intactas
    expect(stats.bestStreak).toBe(10);
    expect(stats.rank).toBe('Historiador');
    expect(stats.collections.map(c => c.bestPoints)).toEqual([20, 2]);
    expect(stats.collections.map(c => c.answered)).toEqual([10, 1]);
    expect(stats.collections.every(c => c.discovered)).toBe(true);
  });
  it('la precisión es global por ficha y no un promedio de partidas', () => {
    let p = recordMatch(emptyProgress(), match('revolucion', 'r'));
    p = recordMatch(p, match('invasiones', 'i', false));
    expect(progressStats(p).accuracy).toBe(91);
    expect(progressStats(p).collections[1]?.answered).toBe(0);
  });
  it('la respuesta parcial aporta medio acierto a precisión', () => {
    const m = match('invasiones', 'parcial');
    m.results[0] = { cardId: 'MYT-011', selected: 'NECESITA CONTEXTO', outcome: 'RESPUESTA PARCIAL', points: 1, xp: 10, sourceConsulted: false, streakAfter: 0 };
    expect(progressStats(recordMatch(emptyProgress(), m)).accuracy).toBe(50);
  });
  it('no revela fichas hasta responderlas, y no cuenta fichas repetidas', () => {
    const card = COLLECTIONS[1]!.cards[0]!;
    expect(canRevealCard(emptyProgress(), card)).toBe(false);
    const p = markAnswered(emptyProgress(), card.id);
    expect(canRevealCard(p, card)).toBe(true);
    expect(markAnswered(p, card.id)).toBe(p);
    expect(progressStats(p).collections[1]?.answered).toBe(1);
  });
  it('conserva datos válidos al recargar y borrar elimina todos los avances', () => {
    const p = recordMatch(emptyProgress(), match('invasiones', 'persistente'));
    expect(parseProgress(JSON.stringify(p))).toEqual(p);
    expect(progressStats(emptyProgress()).xp).toBe(0);
    expect(canRevealCard(emptyProgress(), COLLECTIONS[1]!.cards[0]!)).toBe(false);
  });
});
