import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const rootDir = process.cwd();
const distDir = path.resolve(rootDir, 'dist');
const ssrDir = path.resolve(rootDir, 'dist-ssr');

function escapeHtmlAttr(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildHeadTags(meta) {
  const title = escapeHtmlAttr(meta.title);
  const desc = escapeHtmlAttr(meta.description);
  const url = escapeHtmlAttr(meta.canonicalUrl);
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': meta.path === '/' ? 'Course' : 'LearningResource',
    name: meta.title,
    description: meta.description,
    url: meta.canonicalUrl,
    inLanguage: 'en',
    isAccessibleForFree: true,
  }).replace(/</g, '\\u003c');

  return [
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Interactive Backend Architectures Course" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${desc}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${desc}" />`,
    `<script type="application/ld+json">${jsonLd}</script>`,
  ].join('\n    ');
}

function injectIntoTemplate(template, html, meta) {
  const escapedTitle = escapeHtmlAttr(meta.title);
  const escapedDesc = escapeHtmlAttr(meta.description);

  let output = template.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${escapedTitle}</title>`);
  output = output.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    () => `<meta name="description" content="${escapedDesc}" />`
  );
  output = output.replace('<!--app-head-->', () => buildHeadTags(meta));
  output = output.replace('<!--app-html-->', () => html);
  return output;
}

async function run() {
  const templatePath = path.join(distDir, 'index.html');
  const template = await fs.readFile(templatePath, 'utf8');

  await build({
    root: rootDir,
    logLevel: 'warn',
    build: {
      ssr: 'src/entry-server.tsx',
      outDir: ssrDir,
      emptyOutDir: true,
      rollupOptions: {
        onwarn(warning, defaultHandler) {
          if (
            warning.message?.includes('is dynamically imported by') &&
            warning.message?.includes('but also statically imported by')
          ) {
            return;
          }
          defaultHandler(warning);
        },
      },
    },
  });

  try {
    const serverEntry = pathToFileURL(path.join(ssrDir, 'entry-server.js')).href;
    const { renderRoute, PRERENDER_ROUTES, SITE_ORIGIN } = await import(serverEntry);

    for (const route of PRERENDER_ROUTES) {
      const { html, meta } = renderRoute(route);
      const rendered = injectIntoTemplate(template, html, meta);

      const outFile =
        route === '/'
          ? path.join(distDir, 'index.html')
          : path.join(distDir, `${route.replace(/^\//, '')}.html`);

      await fs.mkdir(path.dirname(outFile), { recursive: true });
      await fs.writeFile(outFile, rendered, 'utf8');
    }

    const sitemapEntries = PRERENDER_ROUTES.map((route) => {
      const loc = `${SITE_ORIGIN}${route === '/' ? '/' : route}`;
      const priority = route === '/' ? '1.0' : route.startsWith('/modules/') ? '0.9' : '0.8';
      return `  <url>\n    <loc>${loc}</loc>\n    <priority>${priority}</priority>\n  </url>`;
    }).join('\n');

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries}\n</urlset>\n`;
    await fs.writeFile(path.join(distDir, 'sitemap.xml'), sitemap, 'utf8');

    const robots = `User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`;
    await fs.writeFile(path.join(distDir, 'robots.txt'), robots, 'utf8');

    console.log(`Prerendered ${PRERENDER_ROUTES.length} static routes + sitemap.xml + robots.txt`);
  } finally {
    await fs.rm(ssrDir, { recursive: true, force: true });
  }
}

run().catch((err) => {
  console.error('Prerender failed:', err);
  process.exit(1);
});
