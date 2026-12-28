import { Link, getRouteApi } from '@tanstack/react-router';
import { useProgress } from '@/progress/ProgressProvider';
import { progressStats } from '@/progress/progress';
import { Button, Eyebrow, Panel, Screen, Stat } from '@/components/game/ui';
import { HomeLink, sectionLinkClass } from '@/components/game/section-ui';
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel } from '@/components/ui/alert-dialog';

const route = getRouteApi('/progreso');
export function ProgressScreen() {
  const { progress, ready, storageError, clear } = useProgress();
  const { descubrimiento } = route.useSearch();
  const stats = progressStats(progress);
  const unlocked = stats.collections.find(c => c.collection.id === descubrimiento && c.discovered)?.collection;
  return <Screen className="justify-start">
    <header className="space-y-2 text-center"><Eyebrow>Tu recorrido</Eyebrow><h1 className="font-serif text-4xl">Mi progreso</h1>
      <p className="text-sm text-muted-foreground">Se guarda solo en este navegador, sin cuentas.</p></header>
    {!ready ? <p role="status">Cargando progreso…</p> : <>
      {storageError && <Panel><p role="status">No pudimos guardar en este navegador. El progreso se mantiene durante esta visita, pero puede perderse al cerrar o recargar.</p></Panel>}
      {!stats.matches && <Panel><h2 className="font-serif text-2xl">Todavía no completaste una partida</h2><p className="mt-2 text-muted-foreground">Jugá Mitos y Verdades para sumar XP y obtener descubrimientos. Las fichas que respondas también quedan registradas.</p></Panel>}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stat label="XP acumulada" value={stats.xp} /><Stat label="Partidas jugadas" value={stats.matches} />
        <Stat label="Mejor racha" value={`x${stats.bestStreak}`} /><Stat label="Precisión general" value={`${stats.accuracy}%`} />
        <Stat label="Mejor rango alcanzado" value={<span className="text-lg">{stats.rank ?? 'Sin rango'}</span>} />
      </div>
      <p className="text-xs text-muted-foreground">La precisión reúne todas las cartas de las partidas terminadas, con medio acierto para respuestas parciales. Las fichas respondidas cuentan fichas distintas, sin incluir tiempos agotados.</p>
      <section className="space-y-3"><h2 className="font-serif text-2xl">Por colección</h2>{stats.collections.map(c => <Panel key={c.collection.id} className="space-y-3">
        <h3 className="font-serif text-xl">{c.collection.name}</h3>
        <dl className="grid gap-3 sm:grid-cols-2"><div><dt className="text-sm text-muted-foreground">Mejor puntaje</dt><dd className="font-serif text-2xl">{c.bestPoints}</dd></div>
        <div><dt className="text-sm text-muted-foreground">Fichas respondidas</dt><dd className="font-serif text-2xl">{c.answered} de {c.collection.cards.length}</dd></div></dl>
      </Panel>)}</section>
      <section className="space-y-3"><h2 className="font-serif text-2xl">Descubrimientos obtenidos</h2>
        {!stats.collections.some(c => c.discovered) && <p className="text-muted-foreground">Completá una colección para obtener su descubrimiento.</p>}
        {stats.collections.filter(c => c.discovered).map(c => <Link key={c.collection.id} to="/progreso" search={{ descubrimiento: c.collection.id }} className={sectionLinkClass}>{c.collection.discovery.name}<span className="mt-1 block text-sm text-muted-foreground">Ver descubrimiento →</span></Link>)}
      </section>
      {unlocked && <Panel className="space-y-4" ><Eyebrow>Descubrimiento obtenido</Eyebrow><h2 className="font-serif text-3xl">{unlocked.discovery.name}</h2>
        <p className="text-sol">{unlocked.discovery.year} · {unlocked.discovery.place}</p>
        <p className="leading-relaxed text-muted-foreground">{unlocked.discovery.description}</p>
        <div><Eyebrow>Evento</Eyebrow><p>{unlocked.discovery.event}</p></div>
        <div><Eyebrow>Personajes</Eyebrow><p>{unlocked.discovery.people.join(' · ')}</p></div>
        <div><Eyebrow>Conceptos</Eyebrow><p>{unlocked.discovery.concepts.join(' · ')}</p></div>
        <div className="space-y-2"><Eyebrow>Cartas relacionadas</Eyebrow>{unlocked.cards.filter(c => unlocked.discovery.relatedCards.includes(c.id)).map(c => <Link key={c.id} to="/explorar" search={{ ficha: c.id, coleccion: unlocked.id }} className="block text-sol underline">{c.id} · {c.title}</Link>)}</div>
        <Link to="/progreso" search={{}} className="inline-block text-sol underline">Cerrar descubrimiento</Link>
      </Panel>}
      <div className="text-center"><AlertDialog><AlertDialogTrigger asChild><Button variant="ghost" disabled={!progress.matches.length && !progress.answeredIds.length}>Borrar mi progreso</Button></AlertDialogTrigger>
        <AlertDialogContent className="w-[calc(100%-2rem)] rounded-2xl border-border bg-card">
          <AlertDialogTitle>¿Borrar todo tu progreso?</AlertDialogTitle><AlertDialogDescription>Se eliminarán tus partidas, XP, fichas respondidas y descubrimientos de este navegador. No se puede deshacer.</AlertDialogDescription>
          <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={clear}>Sí, borrar mi progreso</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog></div>
    </>}
    <HomeLink />
  </Screen>;
}
