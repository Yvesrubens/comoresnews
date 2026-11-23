import test from 'node:test';
import assert from 'node:assert/strict';
import { jsonLdArticle, rssXml, newsSitemapXml, robotsTxt } from '../build/lib/seo.mjs';

const BASE = 'https://comoresnews.com';
const art = (slug, publishedAt, extra = {}) => ({
  title: `Titre ${slug} & co`, slug, date: publishedAt.slice(0, 10), publishedAt, category: 'societe',
  excerpt: 'Chapô <court>.', image: 'https://x.supabase.co/medias/a.jpg', author: 'Comoresnews', ...extra,
});

test('robotsTxt : tout autorisé sauf le back-office, plans du site déclarés', () => {
  const r = robotsTxt(BASE);
  assert.match(r, /^User-agent: \*$/m);
  assert.match(r, /^Disallow: \/admin\/$/m);
  assert.match(r, /^Sitemap: https:\/\/comoresnews\.com\/sitemap\.xml$/m);
  assert.match(r, /^Sitemap: https:\/\/comoresnews\.com\/news-sitemap\.xml$/m);
});

test('jsonLdArticle : NewsArticle avec date et heure de publication, éditeur et logo', () => {
  const j = JSON.parse(jsonLdArticle(art('a', '2026-11-20T09:30:00Z'), `${BASE}/index.php/2026/11/20/a/index.html`, `${BASE}/logo.png`).replace(/^<script[^>]*>|<\/script>$/g, ''));
  assert.equal(j['@type'], 'NewsArticle');
  assert.equal(j.datePublished, '2026-11-20T09:30:00Z');
  assert.equal(j.publisher.logo.url, `${BASE}/logo.png`);
  assert.deepEqual(j.image, ['https://x.supabase.co/medias/a.jpg']);
});

test('rssXml : 50 articles max, les plus récents d’abord, liens absolus, texte échappé', () => {
  const list = Array.from({ length: 60 }, (_, i) => art('s' + i, new Date(Date.UTC(2026, 10, 1, i)).toISOString()));
  const x = rssXml(list, BASE, { courant: '2026-11-23T10:00:00Z' });
  assert.match(x, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.equal((x.match(/<item>/g) || []).length, 50);
  assert.ok(x.indexOf('Titre s59') < x.indexOf('Titre s58'));
  assert.ok(x.includes('<link>https://comoresnews.com/index.php/2026/11/03/s59/index.html</link>'));
  assert.ok(x.includes('Titre s59 &amp; co') && x.includes('Chapô &lt;court&gt;.'));
  assert.match(x, /<pubDate>[A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} 2026 \d{2}:\d{2}:\d{2} GMT<\/pubDate>/);
  assert.ok(x.includes('<atom:link href="https://comoresnews.com/rss.xml" rel="self"'));
});

test('newsSitemapXml : seulement les articles des 2 derniers jours, au format Google News', () => {
  const now = new Date('2026-11-23T12:00:00Z');
  const x = newsSitemapXml([art('recent', '2026-11-22T08:00:00Z'), art('vieux', '2026-11-19T08:00:00Z')], BASE, now);
  assert.ok(x.includes('xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"'));
  assert.ok(x.includes('/recent/index.html') && !x.includes('/vieux/'));
  assert.ok(x.includes('<news:name>Comoresnews</news:name>') && x.includes('<news:language>fr</news:language>'));
  assert.ok(x.includes('<news:publication_date>2026-11-22T08:00:00Z</news:publication_date>'));
  assert.ok(x.includes('<news:title>Titre recent &amp; co</news:title>'));
});

test('accueil : adresse officielle et lien de partage absolus, image de partage, flux RSS annoncé', async () => {
  const { buildHome } = await import('../build/generate.mjs');
  const cats = (await import('../config/categories.json', { with: { type: 'json' } })).default;
  const h = buildHome([], cats, '2026-11-23');
  assert.ok(h.includes('<link rel="canonical" href="https://comoresnews.com/"'));
  assert.ok(h.includes('<meta property="og:url" content="https://comoresnews.com/">'));
  assert.match(h, /<meta property="og:image" content="https:\/\/comoresnews\.com\/[^"]+\.png">/);
  assert.ok(h.includes('<link rel="alternate" type="application/rss+xml" title="Comoresnews" href="rss.xml">'));
});
