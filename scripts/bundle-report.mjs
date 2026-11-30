import { brotliCompressSync, gzipSync } from 'node:zlib';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
const report = {};
for (const app of ['react', 'octane']) {
  const dir = `apps/${app}/dist/assets`;
  report[app] = [];
  for (const file of await readdir(dir)) {
    const body = await readFile(`${dir}/${file}`);
    report[app].push({
      file,
      bytes: body.length,
      gzip: gzipSync(body).length,
      brotli: brotliCompressSync(body).length,
    });
  }
}
await mkdir('reports', { recursive: true });
await writeFile('reports/bundles.json', JSON.stringify(report, null, 2));
console.table(report);
