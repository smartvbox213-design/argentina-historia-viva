import { Link } from '@tanstack/react-router';
import { Panel } from './ui';
import { getSourceById } from '@/data/sources';

export const sectionLinkClass = 'block rounded-2xl border border-sol/60 bg-card/60 p-5 text-left text-foreground transition-colors hover:bg-card focus-visible:outline-2 focus-visible:outline-sol';
export const homeLinkClass = 'inline-flex justify-center rounded-full border border-border px-6 py-4 text-sm font-semibold uppercase tracking-[0.2em] text-foreground hover:border-sol hover:text-sol';
export function HomeLink() {
  return <div className="text-center"><Link to="/" className={homeLinkClass}>Volver al inicio</Link></div>;
}
export function SourceDetails({ ids }: { ids: string[] }) {
  const sources = ids.flatMap(id => { const source = getSourceById(id); return source ? [source] : []; });
  if (!sources.length) return null;
  return <section className="space-y-3"><h3 className="font-serif text-2xl">Fuentes</h3>{sources.map(s =>
    <Panel key={s.id} className="space-y-2 break-words">
      <h4 className="font-serif text-xl">{s.title}</h4>
      <p className="text-sm text-sol">{[s.author, s.year, s.institution, s.type].filter(Boolean).join(' · ')}</p>
      {s.description && <p className="text-sm leading-relaxed text-muted-foreground">{s.description}</p>}
      {s.url && /^https?:\/\//.test(s.url) && <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-sol underline">Consultar fuente</a>}
    </Panel>)}</section>;
}
