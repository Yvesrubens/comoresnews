import { articlePath } from './paths.mjs';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}
function abs(base, p) {
  if (!p) return '';
  return /^https?:/.test(p) ? p : base.replace(/\/$/, '') + '/' + String(p).replace(/^\//, '');
}

// Balises meta description + OpenGraph + Twitter + keywords pour un article.
export function metaTags(a, url) {
  const desc = a.seoDescription || a.excerpt || '';
  const title = a.seoTitle || a.title;
  const img = abs(new URL(url).origin, a.ogImage || a.image);
  const kw = (a.keywords || []).join(', ');
  return [
    `<meta name="description" content="${esc(desc)}">`,
    kw ? `<meta name="keywords" content="${esc(kw)}">` : '',
    `<meta property="og:type" content="article">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(desc)}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    img ? `<meta property="og:image" content="${esc(img)}">` : '',
    `<meta name="twitter:card" content="summary_large_image">`,
  ].filter(Boolean).join('\n');
}

// Données structurées JSON-LD NewsArticle (Google Actualités, « À la une » de Google).
export function jsonLdArticle(a, url, logo) {
  const img = abs(new URL(url).origin, a.ogImage || a.image);
  const data = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: a.seoTitle || a.title,
    description: a.seoDescription || a.excerpt || undefined,
    image: img ? [img] : undefined,
    datePublished: a.publishedAt || a.date,
    dateModified: a.publishedAt || a.date,
    author: { '@type': 'Organization', name: a.author || 'Comoresnews', url: new URL(url).origin + '/' },
    publisher: { '@type': 'Organization', name: 'Comoresnews', ...(logo ? { logo: { '@type': 'ImageObject', url: logo } } : {}) },
    mainEntityOfPage: url,
  };
  return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
}

// sitemap.xml à partir d'entrées {loc, lastmod?}.
export function sitemapXml(entries) {
  const urls = entries
    .map((e) => `  <url><loc>${e.loc}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ''}</url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

const xmlEsc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const quand = (a) => a.publishedAt || a.date;
const recents = (articles) => [...articles].sort((x, y) => String(quand(y)).localeCompare(String(quand(x))));

export function robotsTxt(base) {
  return `User-agent: *
Allow: /
Disallow: /admin/

Sitemap: ${base}/sitemap.xml
Sitemap: ${base}/news-sitemap.xml
`;
}

// Flux RSS 2.0 des 50 derniers articles (agrégateurs, publication automatique sur les réseaux sociaux).
export function rssXml(articles, base, { courant = new Date().toISOString(), max = 50 } = {}) {
  const items = recents(articles).slice(0, max).map((a) => {
    const lien = `${base}/${articlePath(a.date, a.slug)}`;
    const img = abs(base, a.image);
    return `  <item>
    <title>${xmlEsc(a.title)}</title>
    <link>${lien}</link>
    <guid isPermaLink="true">${lien}</guid>
    <pubDate>${new Date(quand(a)).toUTCString()}</pubDate>
    <description>${xmlEsc(a.excerpt || '')}</description>${img ? `
    <enclosure url="${xmlEsc(img)}" type="${/\.png$/i.test(img) ? 'image/png' : 'image/jpeg'}" length="0"/>` : ''}
  </item>`;
  }).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Comoresnews</title>
  <link>${base}/</link>
  <description>L'actualité des Comores et de la diaspora comorienne</description>
  <language>fr</language>
  <lastBuildDate>${new Date(courant).toUTCString()}</lastBuildDate>
  <atom:link href="${base}/rss.xml" rel="self" type="application/rss+xml"/>
${items}
</channel>
</rss>
`;
}

// Plan Google News : articles publiés dans les 2 derniers jours (règle de Google Actualités).
export function newsSitemapXml(articles, base, now = new Date()) {
  const depuis = now.getTime() - 2 * 86400e3;
  const urls = recents(articles).filter((a) => new Date(quand(a)).getTime() >= depuis).map((a) => `  <url>
    <loc>${base}/${articlePath(a.date, a.slug)}</loc>
    <news:news>
      <news:publication><news:name>Comoresnews</news:name><news:language>fr</news:language></news:publication>
      <news:publication_date>${quand(a)}</news:publication_date>
      <news:title>${xmlEsc(a.title)}</news:title>
    </news:news>
  </url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urls}
</urlset>
`;
}
