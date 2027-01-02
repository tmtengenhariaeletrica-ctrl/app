// Guarda o app no aparelho para abrir sem internet. Mudou algum arquivo do app? Aumente VERSAO.
const VERSAO = 'tmt-app-7';
const CALCULO = 'tmt-calculo-0.27.7';      // Python do navegador: grande, só troca quando ele muda
const APP = ['./', 'index.html', 'app.css', 'tema.js', 'app.js', 'base.js', 'sinc.js', 'campos.js', 'boleto.js', 'icones.js', 'motor.js', 'jsqr.js',
  'manifest.webmanifest', 'icones/simbolo.png', 'icones/icone-192.png', 'icones/favicon.png', 'icones/apple-180.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(APP.map((u) => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('tmt-') && k !== VERSAO && k !== CALCULO)
    .map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
/** Compartilhar > TMT (Android): guarda o que veio de outro app e abre a tela que pergunta o que fazer. */
async function receber(req) {
  try {
    const f = await req.formData(), c = await caches.open('recebidos'), t = Date.now();
    const arqs = f.getAll('arquivos').filter((a) => a instanceof File && a.size);
    for (const [i, a] of arqs.entries()) await c.put(`recebido/${t}-${i}`, new Response(a, { headers: { 'content-type': a.type || 'application/octet-stream', 'x-nome': encodeURIComponent(a.name || 'arquivo') } }));
    const txt = ['titulo', 'texto', 'link'].map((k) => f.get(k)).filter(Boolean).join('\n');
    if (txt && !arqs.length) await c.put(`recebido/${t}-texto`, new Response(txt, { headers: { 'content-type': 'text/plain;charset=utf-8', 'x-texto': '1' } }));
  } catch { /* a tela avisa que nada chegou */ }
  return Response.redirect(new URL('./#/recebido', self.registration.scope).href, 303);
}
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method === 'POST' && u.origin === location.origin && u.pathname.endsWith('/compartilhar')) { e.respondWith(receber(e.request)); return; }
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const guarda = u.pathname.includes('/pyodide/') ? CALCULO : VERSAO;
  e.respondWith(caches.open(guarda).then(async (c) => {
    const ja = await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true });
    if (ja) return ja;
    const r = await fetch(e.request);
    if (r.ok) c.put(e.request, r.clone());
    return r;
  }));
});
