const CACHE_NAME = 'meusaldo-v2.4';

const ARQUIVOS_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './css/style.css',
  './css/components.css',
  './css/responsive.css',
  './js/utils.js',
  './js/storage.js',
  './js/state.js',
  './js/calculations.js',
  './js/dashboard.js',
  './js/movimentacoes.js',
  './js/receitas.js',
  './js/despesas.js',
  './js/cartoes.js',
  './js/dividas.js',
  './js/orcamento.js',
  './js/previsao.js',
  './js/calendario.js',
  './js/metas.js',
  './js/alertas.js',
  './js/insights.js',
  './js/relatorios.js',
  './js/configuracoes.js',
  './js/app.js',
  './js/simulador.js',
  './js/onboarding.js'
];

// Instala e salva os arquivos no cache
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ARQUIVOS_CACHE))
  );
  self.skipWaiting();
});

// Remove caches antigos quando você atualizar a versão
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((chaves) =>
      Promise.all(
        chaves.map((chave) => {
          if (chave !== CACHE_NAME) {
            return caches.delete(chave);
          }
        })
      )
    )
  );
  self.clients.claim();
});

// Tenta buscar na rede primeiro; se estiver offline, entrega do cache
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then((resposta) => {
        const clone = resposta.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return resposta;
      })
      .catch(() => caches.match(event.request))
  );
});