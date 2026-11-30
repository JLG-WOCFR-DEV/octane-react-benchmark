import * as stylex from '@octanejs/stylex';
import { useMemo, useRef, useState } from 'octane';
import { useVirtualizer } from '@octanejs/tanstack-virtual';
import { Dialog } from '@octanejs/base-ui/dialog';
import { QueryClient, QueryClientProvider, useQuery } from '@octanejs/tanstack-query';
import {
  Link,
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from '@octanejs/tanstack-router';
import {
  DATASET_SIZES,
  createEmployees,
  download,
  filterAndSortEmployees,
  mockMetadata,
  type Employee,
  type SortDirection,
} from '@benchmark/shared';
const s = stylex.create({
  page: { maxWidth: 1240, margin: '0 auto', padding: 24 },
  nav: { display: 'flex', gap: 12, padding: '12px 24px', backgroundColor: '#0f172a' },
  navLink: { color: 'white', fontWeight: 700, textDecoration: 'none' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: 16, flexWrap: 'wrap' },
  eyebrow: { color: '#1d4ed8', fontWeight: 800 },
  title: { fontSize: 36, margin: '4px 0' },
  muted: { color: '#475569' },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))',
    gap: 12,
    margin: '18px 0',
  },
  card: { backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: 14, padding: 16 },
  value: { fontSize: 24, fontWeight: 800 },
  controls: { display: 'flex', gap: 10, flexWrap: 'wrap', margin: '18px 0' },
  input: { border: '1px solid #94a3b8', borderRadius: 10, padding: '10px 12px', backgroundColor: 'white' },
  button: {
    border: 0,
    borderRadius: 10,
    padding: '10px 14px',
    backgroundColor: '#2563eb',
    color: 'white',
    fontWeight: 700,
    cursor: 'pointer',
    ':disabled': { opacity: 0.55 },
  },
  secondary: { backgroundColor: '#e2e8f0', color: '#0f172a' },
  tableWrap: {
    overflow: 'auto',
    height: 560,
    backgroundColor: 'white',
    border: '1px solid #e2e8f0',
    borderRadius: 16,
  },
  table: { width: '100%', borderCollapse: 'collapse' },
  cell: { padding: 12, textAlign: 'left', borderBottom: '1px solid #e2e8f0' },
  canvas: { position: 'relative' },
  row: {
    position: 'absolute',
    left: 0,
    width: '100%',
    display: 'grid',
    gridTemplateColumns: '2fr 1fr 1fr 1fr',
    alignItems: 'center',
    padding: '0 12px',
    borderBottom: '1px solid #e2e8f0',
  },
  pager: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 },
  lab: { marginTop: 20, padding: 16, borderRadius: 16, backgroundColor: '#0f172a', color: 'white' },
  backdrop: { position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,.65)' },
  viewport: { position: 'fixed', inset: 0, display: 'grid', placeItems: 'center', padding: 20 },
  popup: {
    width: 'min(520px,100%)',
    backgroundColor: 'white',
    color: '#0f172a',
    borderRadius: 18,
    padding: 24,
  },
  form: { display: 'grid', gap: 12, margin: '18px 0' },
  method: { maxWidth: 900, margin: '0 auto', padding: 32, lineHeight: 1.7 },
});
const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
});
function Button(props: any) {
  const { secondary = false, ...rest } = props;
  return <button {...rest} {...stylex.props(s.button, secondary && s.secondary)} />;
}
function RootLayout() {
  return (
    <>
      <nav {...stylex.props(s.nav)}>
        <Link to="/" {...stylex.props(s.navLink)}>
          Benchmark
        </Link>
        <Link to="/methodology" {...stylex.props(s.navLink)}>
          Méthodologie
        </Link>
      </nav>
      <Outlet />
    </>
  );
}
function Home() {
  const metadata = useQuery({ queryKey: ['metadata'], queryFn: mockMetadata, staleTime: 30000 });
  return (
    <>
      <div data-testid="query-status" {...stylex.props(s.page, s.muted)}>
        {metadata.isPending ? 'Chargement…' : `API prête · ${metadata.data?.latencyMs} ms`}
      </div>
      <EmployeeApp />
    </>
  );
}
function Methodology() {
  return (
    <main {...stylex.props(s.method)}>
      <h1>Méthodologie</h1>
      <p>Mêmes données, mêmes interactions, deux échauffements et sept mesures par scénario.</p>
      <ol>
        <li>Builds de production comparables</li>
        <li>Chromium identique</li>
        <li>Médiane et données brutes</li>
        <li>Audit accessibilité</li>
      </ol>
      <Link to="/">Retour au benchmark</Link>
    </main>
  );
}
const rootRoute = createRootRoute({ component: RootLayout });
const indexRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: Home });
const methodologyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/methodology',
  component: Methodology,
});
export const router = createRouter({ routeTree: rootRoute.addChildren([indexRoute, methodologyRoute]) });
export function Providers() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
function EmployeeApp() {
  const [size, setSize] = useState(10000);
  const [query, setQuery] = useState('');
  const [activeOnly, setActiveOnly] = useState(false);
  const [direction, setDirection] = useState<SortDirection>('asc');
  const [page, setPage] = useState(0);
  const [virtualized, setVirtualized] = useState(false);
  const [overrides, setOverrides] = useState<Record<number, Employee>>({});
  const [samples, setSamples] = useState<number[]>([]);
  const base = useMemo(() => createEmployees(size), [size]);
  const employees = useMemo(() => base.map((e) => overrides[e.id] ?? e), [base, overrides]);
  const started = performance.now();
  const filtered = useMemo(
    () => filterAndSortEmployees(employees, query, activeOnly, direction),
    [employees, query, activeOnly, direction],
  );
  const duration = performance.now() - started;
  const rows = filtered.slice(page * 25, page * 25 + 25);
  const maxPage = Math.max(0, Math.ceil(filtered.length / 25) - 1);
  return (
    <main {...stylex.props(s.page)} data-framework="octane">
      <header {...stylex.props(s.header)}>
        <div>
          <div {...stylex.props(s.eyebrow)}>Octane 0.1.17</div>
          <h1 {...stylex.props(s.title)}>Employee Directory</h1>
          <p {...stylex.props(s.muted)}>Application complète React contre Octane.</p>
        </div>
        <strong>
          {filtered.length.toLocaleString('fr-FR')} résultats · {duration.toFixed(2)} ms
        </strong>
      </header>
      <section {...stylex.props(s.grid)}>
        <Metric label="Dataset" value={size} />
        <Metric label="Actifs" value={employees.filter((e) => e.active).length} />
        <Metric label="Résultats" value={filtered.length} />
        <Metric label="Nœuds visibles" value={virtualized ? '≈ 25' : '25'} />
      </section>
      <EmployeeEditor employee={filtered[0]} onSave={(e) => setOverrides((v) => ({ ...v, [e.id]: e }))} />
      <section {...stylex.props(s.controls)}>
        <select
          aria-label="Taille du dataset"
          value={size}
          onInput={(e) => setSize(Number((e.target as HTMLSelectElement).value))}
          {...stylex.props(s.input)}
        >
          {DATASET_SIZES.map((v) => (
            <option key={v} value={v}>
              {v.toLocaleString('fr-FR')}
            </option>
          ))}
        </select>
        <input
          aria-label="Rechercher"
          value={query}
          onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
          {...stylex.props(s.input)}
        />
        <Button onClick={() => setActiveOnly((v) => !v)} aria-pressed={activeOnly}>
          {activeOnly ? 'Actifs uniquement' : 'Tous les statuts'}
        </Button>
        <Button secondary onClick={() => setDirection((v) => (v === 'asc' ? 'desc' : 'asc'))}>
          Salaire {direction === 'asc' ? '↑' : '↓'}
        </Button>
        <Button secondary onClick={() => setVirtualized((v) => !v)} aria-pressed={virtualized}>
          {virtualized ? 'Mode paginé' : 'Mode virtualisé'}
        </Button>
      </section>
      {virtualized ? <VirtualList rows={filtered} /> : <EmployeeTable rows={rows} />}
      {!virtualized && (
        <footer {...stylex.props(s.pager)}>
          <Button secondary disabled={page === 0} onClick={() => setPage((v) => Math.max(0, v - 1))}>
            Précédent
          </Button>
          <span>
            Page {page + 1} / {maxPage + 1}
          </span>
          <Button
            secondary
            disabled={page === maxPage}
            onClick={() => setPage((v) => Math.min(maxPage, v + 1))}
          >
            Suivant
          </Button>
        </footer>
      )}
      <section {...stylex.props(s.lab)}>
        <h2>Laboratoire</h2>
        <Button onClick={() => setSamples((v) => [duration, ...v].slice(0, 100))}>Capturer</Button>{' '}
        <Button
          secondary
          disabled={!samples.length}
          onClick={() =>
            download('octane-samples.json', JSON.stringify(samples, null, 2), 'application/json')
          }
        >
          Exporter JSON
        </Button>
        <p data-testid="samples">{samples.length ? `${samples.length} mesure(s)` : 'Aucune mesure'}</p>
      </section>
    </main>
  );
}
function Metric({ label, value }: { label: string; value: number | string }) {
  return (
    <article {...stylex.props(s.card)}>
      <div {...stylex.props(s.muted)}>{label}</div>
      <div {...stylex.props(s.value)}>
        {typeof value === 'number' ? value.toLocaleString('fr-FR') : value}
      </div>
    </article>
  );
}
function EmployeeTable({ rows }: { rows: Employee[] }) {
  return (
    <div tabIndex={0} aria-label="Tableau des employés" {...stylex.props(s.tableWrap)}>
      <table {...stylex.props(s.table)}>
        <thead>
          <tr>
            <th {...stylex.props(s.cell)}>Nom</th>
            <th {...stylex.props(s.cell)}>Équipe</th>
            <th {...stylex.props(s.cell)}>Salaire</th>
            <th {...stylex.props(s.cell)}>Statut</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((e) => (
            <tr key={e.id}>
              <td {...stylex.props(s.cell)}>
                {e.name}
                <br />
                <small>{e.email}</small>
              </td>
              <td {...stylex.props(s.cell)}>{e.department}</td>
              <td {...stylex.props(s.cell)}>{e.salary.toLocaleString('fr-FR')} €</td>
              <td {...stylex.props(s.cell)}>{e.active ? 'Actif' : 'Inactif'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function VirtualList({ rows }: { rows: Employee[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const v = useVirtualizer({
    count: rows.length,
    getScrollElement: () => ref.current,
    estimateSize: () => 64,
    overscan: 8,
  });
  return (
    <div
      ref={ref}
      tabIndex={0}
      aria-label="Liste virtualisée des employés"
      {...stylex.props(s.tableWrap)}
      data-testid="virtual-viewport"
    >
      <div {...stylex.props(s.canvas)} style={{ height: v.getTotalSize() }}>
        {v.getVirtualItems().map((item) => {
          const e = rows[item.index];
          return (
            <div
              key={item.key}
              data-index={item.index}
              ref={v.measureElement}
              {...stylex.props(s.row)}
              style={{ height: item.size, transform: `translateY(${item.start}px)` }}
            >
              <span>{e.name}</span>
              <span>{e.department}</span>
              <span>{e.salary.toLocaleString('fr-FR')} €</span>
              <span>{e.active ? 'Actif' : 'Inactif'}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
function EmployeeEditor({ employee, onSave }: { employee?: Employee; onSave: (e: Employee) => void }) {
  const [name, setName] = useState(employee?.name ?? '');
  const [salary, setSalary] = useState(employee?.salary ?? 0);
  if (!employee) return null;
  return (
    <Dialog.Root>
      <Dialog.Trigger {...stylex.props(s.button)}>Modifier le premier résultat</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop {...stylex.props(s.backdrop)} />
        <Dialog.Viewport {...stylex.props(s.viewport)}>
          <Dialog.Popup {...stylex.props(s.popup)}>
            <Dialog.Title>Modifier l’employé</Dialog.Title>
            <Dialog.Description>Modification locale pour le benchmark.</Dialog.Description>
            <div {...stylex.props(s.form)}>
              <label>
                Nom
                <input
                  aria-label="Nom de l’employé"
                  value={name}
                  onInput={(e) => setName((e.target as HTMLInputElement).value)}
                  {...stylex.props(s.input)}
                />
              </label>
              <label>
                Salaire
                <input
                  aria-label="Salaire de l’employé"
                  type="number"
                  value={salary}
                  onInput={(e) => setSalary(Number((e.target as HTMLInputElement).value))}
                  {...stylex.props(s.input)}
                />
              </label>
            </div>
            <Dialog.Close {...stylex.props(s.button, s.secondary)}>Annuler</Dialog.Close>{' '}
            <Dialog.Close
              onClick={() => onSave({ ...employee, name: name.trim() || employee.name, salary })}
              {...stylex.props(s.button)}
            >
              Enregistrer
            </Dialog.Close>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
