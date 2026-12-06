import type { legalDocuments } from './legal';

const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

export function renderLegalPage(doc: typeof legalDocuments[number]) {
  const content = doc.paragraphs.map(p => `${p.heading ? `<h2>${escape(p.heading)}</h2>` : ''}<p>${escape(p.text)}</p>`).join('\n');
  return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>${escape(doc.title)} | Наталья Журавлева</title><style>body{max-width:760px;margin:0 auto;padding:40px 24px;font:18px/1.7 system-ui,sans-serif;color:#172638;background:#faf7f1}h1{font-size:30px;line-height:1.25}h2{font-size:21px}a{color:#29405a}a:focus-visible{outline:3px solid #bd9651}p{overflow-wrap:anywhere}</style></head><body><nav><a href="../#order">Вернуться к заявке</a></nav><main><h1>${escape(doc.title)}</h1>${content}</main></body></html>`;
}
