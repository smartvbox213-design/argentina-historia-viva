import { Link, getRouteApi } from '@tanstack/react-router';
import { COLLECTIONS } from '@/data/cards';
import { ENTITIES, EXPLORATION_TABS, entityIds, explorationCards, relatedCards, relatedEntities, type ExplorationEntity } from '@/data/exploration';
import { useProgress } from '@/progress/ProgressProvider';
import { canRevealCard } from '@/progress/progress';
import { Eyebrow, Panel, Screen } from '@/components/game/ui';
import { HomeLink, sectionLinkClass, SourceDetails } from '@/components/game/section-ui';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

const route = getRouteApi('/explorar');
export function ExploreScreen() {
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const { progress, ready } = useProgress();
  const tab = EXPLORATION_TABS.find(t => t === search.pestana) ?? 'Lugares';
  const filter = search.coleccion ? { coleccion: search.coleccion } : {};
  const cards = explorationCards(search.coleccion);
  const ids = new Set(cards.flatMap(entityIds));
  const entities = search.coleccion ? ENTITIES.filter(e => ids.has(e.id)) : ENTITIES;
  const entity = entities.find(e => e.id === search.entidad);
  const card = cards.find(c => c.id === search.ficha);
  const connectedCards = entity ? relatedCards(entity.id, cards) : card ? [card] : [];
  const connectedEntities = relatedEntities(connectedCards, entity?.id);
  const entityLink = (e: ExplorationEntity) => <Link key={e.id} to="/explorar" search={{ ...filter, entidad: e.id, pestana: e.kind }} className={sectionLinkClass}>{e.name}</Link>;
  return <Screen className="justify-start">
    <header className="space-y-2 text-center"><Eyebrow>Consulta histórica</Eyebrow><h1 className="font-serif text-4xl">Explorar Argentina</h1><p className="text-sm text-muted-foreground">Lugares, personajes y eventos de las colecciones.</p></header>
    <section className="space-y-3"><h2 className="text-xs uppercase tracking-[0.2em] text-sol">Filtrar por colección</h2>
      <div className="grid gap-3 sm:grid-cols-3"><Link to="/explorar" search={{ pestana: tab }} aria-current={!search.coleccion ? 'true' : undefined} className={`${sectionLinkClass} ${!search.coleccion ? 'shadow-glow' : ''}`}>Todas las colecciones</Link>
        {COLLECTIONS.map(c => <Link key={c.id} to="/explorar" search={{ pestana: tab, coleccion: c.id }} aria-current={search.coleccion === c.id ? 'true' : undefined} className={`${sectionLinkClass} ${search.coleccion === c.id ? 'shadow-glow' : ''}`}>{c.name}</Link>)}
      </div>
    </section>
    {(entity || card) ? <>
      <Link to="/explorar" search={{ pestana: tab, ...filter }} className="text-sol underline">Volver al listado</Link>
      <Panel className="space-y-4 break-words"><Eyebrow>{entity?.kind ?? 'Ficha'}</Eyebrow><h2 className="font-serif text-3xl">{entity?.name ?? card?.title}</h2>
        {entity && <><p className="leading-relaxed text-muted-foreground">{entity.description}</p>
          {entity.year && <p className="text-sol">{entity.year}</p>}{entity.province && <p className="text-sm">Provincia: {entity.province}</p>}
          {entity.latitude != null && <p>Latitud: {entity.latitude}</p>}{entity.longitude != null && <p>Longitud: {entity.longitude}</p>}
        </>}
        {card && <><p className="text-lg leading-relaxed">{card.statement}</p>
          {ready && canRevealCard(progress, card) ? <><div><Eyebrow>Respuesta correcta</Eyebrow><p className="mt-2 text-sol">{card.correctAnswer}</p></div><div><Eyebrow>¿Por qué?</Eyebrow><p className="mt-2 text-muted-foreground">{card.explanation}</p></div><div><Eyebrow>Contexto</Eyebrow><p className="mt-2 text-muted-foreground">{card.context}</p></div></> : <p className="text-sm text-muted-foreground">Respondé esta ficha en una partida para ver su respuesta y explicación.</p>}
        </>}
      </Panel>
      {entity && <SourceDetails ids={entity.sourceIds} />}
      {card && ready && canRevealCard(progress, card) && <SourceDetails ids={card.sourceIds} />}
      {entity && connectedCards.length > 0 && <section className="space-y-3"><h3 className="font-serif text-2xl">Fichas relacionadas</h3>{connectedCards.map(c => <Link key={c.id} to="/explorar" search={{ ...filter, pestana: tab, ficha: c.id }} className={sectionLinkClass}><span className="block font-serif text-xl">{c.id} · {c.title}</span><span className="mt-2 block text-sm text-muted-foreground">{c.statement}</span></Link>)}</section>}
      {EXPLORATION_TABS.map(kind => { const entries = connectedEntities.filter(e => e.kind === kind); return entries.length > 0 ? <section key={kind} className="space-y-3"><h3 className="font-serif text-2xl">{kind} relacionados</h3><div className="grid gap-3 sm:grid-cols-2">{entries.map(entityLink)}</div></section> : null; })}
      {entity && !connectedCards.length && <p className="text-muted-foreground">No hay fichas relacionadas en esta colección.</p>}
    </> : <Tabs value={tab} onValueChange={value => { void navigate({ search: { ...filter, pestana: value } }); }}>
      <TabsList className="grid h-auto w-full grid-cols-3 bg-card p-1">{EXPLORATION_TABS.map(t => <TabsTrigger key={t} value={t} className="py-3 data-[state=active]:text-sol">{t}</TabsTrigger>)}</TabsList>
      {EXPLORATION_TABS.map(t => <TabsContent key={t} value={t}><div className="grid gap-3 sm:grid-cols-2">{entities.filter(e => e.kind === t).map(entityLink)}</div>{!entities.some(e => e.kind === t) && <p className="py-5 text-muted-foreground">No hay entradas para esta colección.</p>}</TabsContent>)}
    </Tabs>}
    <HomeLink />
  </Screen>;
}
