import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
await mkdir('reports/raw', { recursive: true });
const files = (await readdir('reports/raw')).filter((f) => f.endsWith('.json'));
const data = await Promise.all(
  files.map(async (f) => JSON.parse(await readFile(`reports/raw/${f}`, 'utf8'))),
);
await writeFile(
  'reports/index.html',
  `<!doctype html><html lang="fr"><meta charset="utf-8"><title>Rapport V0.6</title><style>body{font:16px system-ui;max-width:1100px;margin:auto;padding:30px;background:#f8fafc}pre{background:white;padding:20px;border-radius:16px;overflow:auto}</style><h1>React vs Octane V0.6</h1><p>Rapport consolidé généré le ${new Date().toLocaleString('fr-FR')}.</p><pre>${JSON.stringify(data, null, 2).replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</pre>`,
);
