import type { APIRoute } from 'astro';
import { SITE, getSeiten, uebersetzungen } from '../lib/site';

export const prerender = true;

export const GET: APIRoute = async () => {
  const alle = await getSeiten();
  const heute = new Date().toISOString().slice(0, 10);
  const urls = alle.map(s => {
    const alt = uebersetzungen(alle, s.seite)
      .map(x => `    <xhtml:link rel="alternate" hreflang="${x.sprache}" href="${SITE.url}${x.url}"/>`)
      .join('\n');
    return `  <url>\n    <loc>${SITE.url}${s.url}</loc>\n    <lastmod>${heute}</lastmod>\n${alt}\n  </url>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
