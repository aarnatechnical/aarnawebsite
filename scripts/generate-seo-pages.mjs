import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getCanonicalUrl, ROUTE_SEO } from '../src/seo/seoConfig.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../dist');

const HEAD_START = '<!-- SEO_HEAD_START -->';
const HEAD_END = '<!-- SEO_HEAD_END -->';
const NOSCRIPT_START = '<!-- SEO_NOSCRIPT_START -->';
const NOSCRIPT_END = '<!-- SEO_NOSCRIPT_END -->';

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderHead(seo) {
  const canonical = getCanonicalUrl(seo);
  const title = escapeHtml(seo.title);
  const desc = escapeHtml(seo.description);
  const robots = escapeHtml(seo.robots);
  const ogImg = escapeHtml(seo.ogImage);
  const ogImgAlt = escapeHtml(seo.ogImageAlt);

  const lines = [
    HEAD_START,
    `    <title>${title}</title>`,
    `    <meta name="description" content="${desc}" />`,
    `    <meta name="robots" content="${robots}" />`,
    `    <meta name="googlebot" content="${robots}" />`,
    `    <link rel="canonical" href="${escapeHtml(canonical)}" />`,
    `    <meta property="og:type" content="${escapeHtml(seo.ogType)}" />`,
    `    <meta property="og:title" content="${title}" />`,
    `    <meta property="og:description" content="${desc}" />`,
    `    <meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `    <meta property="og:image" content="${ogImg}" />`,
    `    <meta property="og:image:alt" content="${ogImgAlt}" />`,
    `    <meta property="og:image:width" content="${escapeHtml(seo.ogImageWidth)}" />`,
    `    <meta property="og:image:height" content="${escapeHtml(seo.ogImageHeight)}" />`,
    `    <meta name="twitter:title" content="${title}" />`,
    `    <meta name="twitter:description" content="${desc}" />`,
    `    <meta name="twitter:image" content="${ogImg}" />`,
    `    <meta name="twitter:image:alt" content="${ogImgAlt}" />`,
  ];

  if (seo.jsonLd) {
    const safeJson = JSON.stringify(seo.jsonLd).replaceAll('<', '\\u003c');
    lines.push(
      `    <script id="aarna-jsonld" type="application/ld+json">${safeJson}</script>`
    );
  }

  lines.push(`    ${HEAD_END}`);
  return lines.join('\n');
}

function renderNoscript(seo) {
  const ns = seo.noscript;
  if (!ns) return `${NOSCRIPT_START}\n    ${NOSCRIPT_END}`;

  const linksHtml = (ns.links || [])
    .map((link) => `<a href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a>`)
    .join(' &middot; ');

  const extraHtml = ns.extra ? `\n        <p>${escapeHtml(ns.extra)}</p>` : '';

  return [
    NOSCRIPT_START,
    '    <noscript>',
    '      <main style="max-width:720px;margin:40px auto;padding:0 20px;font-family:sans-serif;line-height:1.6;">',
    `        <h1>${escapeHtml(ns.heading)}</h1>`,
    `        <p>${escapeHtml(ns.summary)}</p>${extraHtml}`,
    `        <nav aria-label="Site navigation">${linksHtml}</nav>`,
    '        <p>Vignana Bharathi Institute of Technology (VBIT), Near HPCL, Ghatkesar, Aushapur, Hyderabad, Telangana 501301 &middot; <a href="mailto:aarna@vbithyd.ac.in">aarna@vbithyd.ac.in</a></p>',
    '      </main>',
    '    </noscript>',
    `    ${NOSCRIPT_END}`,
  ].join('\n');
}

function replaceBlock(html, startMarker, endMarker, replacement) {
  const startIdx = html.indexOf(startMarker);
  const endIdx = html.indexOf(endMarker);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    throw new Error(`Missing marker block: ${startMarker} ... ${endMarker}`);
  }
  return html.slice(0, startIdx) + replacement + html.slice(endIdx + endMarker.length);
}

function renderSitemap(entries, lastmod) {
  const urls = entries.map((seo) => {
    const loc = escapeHtml(getCanonicalUrl(seo));
    return [
      '  <url>',
      `    <loc>${loc}</loc>`,
      `    <lastmod>${lastmod}</lastmod>`,
      `    <changefreq>${seo.changefreq}</changefreq>`,
      `    <priority>${seo.priority}</priority>`,
      '  </url>',
    ].join('\n');
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

async function main() {
  const templatePath = path.join(DIST_DIR, 'index.html');
  const template = await readFile(templatePath, 'utf8');
  const routes = Object.values(ROUTE_SEO);

  for (const seo of routes) {
    let html = replaceBlock(template, HEAD_START, HEAD_END, renderHead(seo));
    html = replaceBlock(html, NOSCRIPT_START, NOSCRIPT_END, renderNoscript(seo));
    const targetPath = path.join(DIST_DIR, seo.outputFile);
    await mkdir(path.dirname(targetPath), { recursive: true });
    await writeFile(targetPath, html, 'utf8');
  }

  const lastmod = new Date().toISOString().slice(0, 10);
  const sitemapEntries = routes.filter((seo) => seo.inSitemap);
  await writeFile(
    path.join(DIST_DIR, 'sitemap.xml'),
    renderSitemap(sitemapEntries, lastmod),
    'utf8'
  );

  console.log(
    `Generated ${routes.length} SEO HTML files and sitemap.xml (${sitemapEntries.length} URLs, lastmod ${lastmod}).`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
