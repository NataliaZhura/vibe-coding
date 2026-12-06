import { readFile, writeFile, rm, mkdir } from 'node:fs/promises';
import { createServer } from 'vite';

const preview = process.argv.includes('--preview');
const server = await createServer({
  mode: preview ? 'preview' : 'production',
  server: { middlewareMode: true },
  appType: 'custom',
});
try {
  const { render, legalDocuments } = await server.ssrLoadModule('/src/entry-server.tsx');
  const { renderLegalPage } = await server.ssrLoadModule('/src/legal-page.ts');
  const template = await readFile('dist/index.html', 'utf8');
  if (!template.includes('<!--app-html-->')) throw new Error('Missing prerender outlet');
  let html = template.replace('<!--app-html-->', render());
  if (preview) {
    html = html.replace('name="robots" content="index,follow"', 'name="robots" content="noindex,nofollow"');
    await writeFile('dist/robots.txt', 'User-agent: *\nDisallow: /\n');
    await rm('dist/sitemap.xml', { force: true });
  }
  await writeFile('dist/index.html', html);
  await mkdir('dist/legal', { recursive: true });
  for (const doc of legalDocuments) {
    await writeFile(`dist/legal/${doc.id}.html`, renderLegalPage(doc));
  }
  console.log(`Prerendered ${preview ? 'preview (noindex)' : 'production'} HTML`);
} finally {
  await server.close();
}
