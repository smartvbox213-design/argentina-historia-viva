import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { useProgress } from "@/progress/ProgressProvider";
import { COLLECTIONS, getCollection } from "@/data/cards";
import { evaluate, pointsFor, summarize, xpFor } from "@/game/scoring";
import type { AnswerOption, Card, CardResult, Collection, Outcome, Phase, Summary } from "@/types/game";

interface GameState {
  phase: Phase;
  collection: Collection;
  setCollection: (id: string) => void;
  cards: Card[];
  index: number;
  current: Card;
  selected: AnswerOption | null;
  outcome: Outcome | null;
  sourceConsulted: boolean;
  streak: number;
  results: CardResult[];
  elapsed: number;
  summary: Summary | null;
  goTo: (phase: Phase) => void;
  start: () => void;
  answer: (option: AnswerOption | null) => void;
  consultSource: () => void;
  next: () => void;
  reset: () => void;
  tick: () => void;
}

const GameContext = createContext<GameState | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [collectionId, setCollectionId] = useState(COLLECTIONS[0]!.id);
  const collection = getCollection(collectionId);
  const cards = collection.cards;
  const [phase, setPhase] = useState<Phase>("home");
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<AnswerOption | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [sourceConsulted, setSourceConsulted] = useState(false);
  const [streak, setStreak] = useState(0);
  const [results, setResults] = useState<CardResult[]>([]);
  const [elapsed, setElapsed] = useState(0);

  const { answerCard, saveMatch } = useProgress();
  const matchId = useRef<string | null>(null);
  const advancing = useRef(false);

  const current = cards[index] ?? cards[0]!;

  const start = useCallback(() => {
    matchId.current = crypto.randomUUID();
    advancing.current = false;
    setIndex(0);
    setSelected(null);
    setOutcome(null);
    setSourceConsulted(false);
    setStreak(0);
    setResults([]);
    setElapsed(0);
    setPhase("play");
  }, []);

  const answer = useCallback(
    (option: AnswerOption | null) => {
      if (option !== null) answerCard(current.id);
      advancing.current = false;
      const result = evaluate(option, current.correctAnswer);
      setSelected(option);
      setOutcome(result);
      setSourceConsulted(false);
      setStreak((s) => (result === "CORRECTO" ? s + 1 : 0));
      setPhase("reveal");
    },
    [current, answerCard],
  );

  const consultSource = useCallback(() => setSourceConsulted(true), []);

  const next = useCallback(() => {
    if (!outcome || advancing.current) return;
    advancing.current = true;
    const nextStreak = outcome === "CORRECTO" ? streak : 0;
    const entry: CardResult = {
      cardId: current.id,
      selected,
      outcome,
      points: pointsFor(outcome),
      xp: xpFor(outcome, sourceConsulted),
      sourceConsulted,
      streakAfter: nextStreak,
    };
    const completedResults = [...results, entry];
    setResults(completedResults);
    setSelected(null);
    setOutcome(null);
    setSourceConsulted(false);
    if (index + 1 >= cards.length) {
      if (matchId.current) saveMatch({ id: matchId.current, collectionId, results: completedResults });
      setPhase("results");
    } else {
      setIndex(index + 1);
      setPhase("play");
    }
  }, [outcome, streak, current, selected, sourceConsulted, results, index, cards.length, collectionId, saveMatch]);

  const reset = useCallback(() => {
    setPhase("home");
    setIndex(0);
    setSelected(null);
    setOutcome(null);
    setSourceConsulted(false);
    setStreak(0);
    setResults([]);
    setElapsed(0);
  }, []);

  const tick = useCallback(() => setElapsed((e) => e + 1), []);

  const summary = useMemo(
    () => (results.length ? summarize(results, cards.length) : null),
    [results, cards.length],
  );

  const value: GameState = {
    phase,
    collection,
    setCollection: setCollectionId,
    cards,
    index,
    current,
    selected,
    outcome,
    sourceConsulted,
    streak,
    results,
    elapsed,
    summary,
    goTo: setPhase,
    start,
    answer,
    consultSource,
    next,
    reset,
    tick,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used within GameProvider");
  return ctx;
}
