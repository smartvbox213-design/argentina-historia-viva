import { createFileRoute } from '@tanstack/react-router';
import { ProgressScreen } from '@/screens/ProgressScreen';

export const Route = createFileRoute('/progreso')({
  validateSearch: (search: Record<string, unknown>): { descubrimiento?: string } =>
    typeof search['descubrimiento'] === 'string' ? { descubrimiento: search['descubrimiento'] } : {},
  head: () => ({ meta: [
    { title: 'Mi progreso — Argentina: Historia de una Nación' },
    { name: 'description', content: 'Tu progreso local, partidas y descubrimientos en el juego de historia argentina.' },
    { property: 'og:title', content: 'Mi progreso — Argentina: Historia de una Nación' },
    { property: 'og:description', content: 'Tu recorrido, estadísticas y descubrimientos.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' },
  ] }),
  component: ProgressPage,
});
function ProgressPage() { return <div className="min-h-screen bg-background bg-museo text-foreground"><ProgressScreen /></div>; }
