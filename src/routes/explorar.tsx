import { createFileRoute } from '@tanstack/react-router';
import { ExploreScreen } from '@/screens/ExploreScreen';

export const Route = createFileRoute('/explorar')({
  validateSearch: (search: Record<string, unknown>): { pestana?: string; coleccion?: string; entidad?: string; ficha?: string } => ({
    ...(typeof search['pestana'] === 'string' ? { pestana: search['pestana'] } : {}),
    ...(typeof search['coleccion'] === 'string' ? { coleccion: search['coleccion'] } : {}),
    ...(typeof search['entidad'] === 'string' ? { entidad: search['entidad'] } : {}),
    ...(typeof search['ficha'] === 'string' ? { ficha: search['ficha'] } : {}),
  }),
  head: () => ({ meta: [
    { title: 'Explorar Argentina — Historia de una Nación' },
    { name: 'description', content: 'Consultá lugares, personajes, eventos y fuentes de las colecciones del juego.' },
    { property: 'og:title', content: 'Explorar Argentina — Historia de una Nación' },
    { property: 'og:description', content: 'Lugares, personajes y eventos conectados con las fichas históricas.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' },
  ] }),
  component: ExplorePage,
});
function ExplorePage() { return <div className="min-h-screen bg-background bg-museo text-foreground"><ExploreScreen /></div>; }
