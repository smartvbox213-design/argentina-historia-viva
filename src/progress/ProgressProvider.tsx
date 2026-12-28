import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { emptyProgress, markAnswered, parseProgress, PROGRESS_KEY, recordMatch, type Progress, type SavedMatch } from './progress';

interface ProgressContextValue {
  progress: Progress; ready: boolean; storageError: boolean;
  answerCard: (id: string) => void; saveMatch: (match: SavedMatch) => void; clear: () => void;
}
const Context = createContext<ProgressContextValue | null>(null);
export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState(emptyProgress);
  const current = useRef(progress);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    try { current.current = parseProgress(window.localStorage.getItem(PROGRESS_KEY)); }
    catch { current.current = emptyProgress(); setStorageError(true); }
    setProgress(current.current);
    setReady(true);
  }, []);
  const update = useCallback((change: (previous: Progress) => Progress) => {
    const next = change(current.current);
    if (next === current.current) return;
    current.current = next;
    setProgress(next);
    try { window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(next)); setStorageError(false); }
    catch { setStorageError(true); }
  }, []);
  const answerCard = useCallback((id: string) => update(p => markAnswered(p, id)), [update]);
  const saveMatch = useCallback((match: SavedMatch) => update(p => recordMatch(p, match)), [update]);
  const clear = useCallback(() => update(() => emptyProgress()), [update]);
  return <Context.Provider value={{ progress, ready, storageError, answerCard, saveMatch, clear }}>{children}</Context.Provider>;
}
export function useProgress() {
  const context = useContext(Context);
  if (!context) throw new Error('useProgress requires ProgressProvider');
  return context;
}
