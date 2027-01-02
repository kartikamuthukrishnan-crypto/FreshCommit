export const SITE_ORIGIN = 'https://www.freshcommits.com';

export function escapeHtml(str: unknown): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function safeJsonForScript(obj: unknown): string {
  return JSON.stringify(obj, null, 2)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

export function truncateText(str: string, maxLen = 158): string {
  const clean = String(str || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

const MONTH_INDEX: Record<string, string> = {
  january: '01',
  jan: '01',
  february: '02',
  feb: '02',
  march: '03',
  mar: '03',
  april: '04',
  apr: '04',
  may: '05',
  june: '06',
  jun: '06',
  july: '07',
  jul: '07',
  august: '08',
  aug: '08',
  september: '09',
  sep: '09',
  sept: '09',
  october: '10',
  oct: '10',
  november: '11',
  nov: '11',
  december: '12',
  dec: '12',
};

export function formatIsoDate(humanDate?: string, fallbackIso = '2026-11-20T08:00:00Z'): string {
  const raw = String(humanDate || '').trim();
  if (!raw) return fallbackIso;

  // Already ISO YYYY-MM-DD
  const isoMatch = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  if (isoMatch) return `${isoMatch[1]}T08:00:00Z`;

  // "November 2026" or "Nov 15, 2026"
  const monthDayYear = raw.match(/^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/);
  if (monthDayYear) {
    const m = MONTH_INDEX[monthDayYear[1].toLowerCase()];
    const d = monthDayYear[2].padStart(2, '0');
    if (m) return `${monthDayYear[3]}-${m}-${d}T08:00:00Z`;
  }

  const monthYear = raw.match(/^([A-Za-z]+)\s+(\d{4})$/);
  if (monthYear) {
    const m = MONTH_INDEX[monthYear[1].toLowerCase()];
    if (m) return `${monthYear[2]}-${m}-15T08:00:00Z`;
  }

  return fallbackIso;
}

export function renderSiteHeaderNav(activePath: string): string {
  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/jobs', label: 'All Jobs' },
    { href: '/companies', label: 'Companies' },
    { href: '/salary-guide', label: 'Salary Guide' },
    { href: '/pulse', label: 'Pulse' },
    { href: '/insights', label: 'Career Insights' },
    { href: '/career-tools', label: 'Career Tools' },
    { href: '/project-blueprints', label: 'Project Blueprints' },
  ];

  const linksHtml = navLinks
    .map((item) => {
      const isActive = item.href === activePath;
      return `<a href="${item.href}" style="color:${isActive ? '#1a73e8' : '#3c4043'};font-weight:${isActive ? '700' : '500'};text-decoration:none;font-size:14px;">${escapeHtml(item.label)}</a>`;
    })
    .join('');

  return `<header style="background:#ffffff;border-bottom:1px solid #dadce0;padding:16px 24px;">
  <div style="max-width:1120px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;">
    <a href="/" style="text-decoration:none;color:#0f172a;font-size:20px;font-weight:800;letter-spacing:-0.4px;">Fresh<span style="color:#10b981;">Commits</span> <span style="font-size:11px;background:#d1fae5;color:#065f46;padding:2px 8px;border-radius:9999px;font-weight:700;vertical-align:middle;">0–2 YoE Only</span></a>
    <nav aria-label="Primary Navigation" style="display:flex;flex-wrap:wrap;gap:18px;align-items:center;">${linksHtml}</nav>
  </div>
</header>`;
}

export function renderSiteFooter(): string {
  return `<footer style="margin-top:48px;border-top:1px solid #dadce0;background:#ffffff;padding:28px 24px;color:#5f6368;font-size:13px;">
  <div style="max-width:1120px;margin:0 auto;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:16px;">
    <span>&copy; 2026 FreshCommits.com &middot; Verified Entry-Level &amp; New Grad Software Engineering Jobs (0–2 YoE)</span>
    <nav aria-label="Footer Navigation" style="display:flex;flex-wrap:wrap;gap:16px;">
      <a href="/jobs" style="color:#5f6368;text-decoration:none;">Jobs</a>
      <a href="/insights" style="color:#5f6368;text-decoration:none;">Career Guides</a>
      <a href="/salary-guide" style="color:#5f6368;text-decoration:none;">Salary Index</a>
      <a href="/pulse" style="color:#5f6368;text-decoration:none;">Pulse</a>
      <a href="/companies" style="color:#5f6368;text-decoration:none;">Companies</a>
      <a href="/career-tools" style="color:#5f6368;text-decoration:none;">Career Tools</a>
      <a href="/project-blueprints" style="color:#5f6368;text-decoration:none;">Blueprints</a>
      <a href="/about/" style="color:#5f6368;text-decoration:none;">About</a>
      <a href="/contact/" style="color:#5f6368;text-decoration:none;">Contact</a>
      <a href="/privacy-policy/" style="color:#5f6368;text-decoration:none;">Privacy</a>
      <a href="/terms/" style="color:#5f6368;text-decoration:none;">Terms</a>
    </nav>
  </div>
</footer>`;
}

export interface RenderSsrPageOptions {
  request: Request;
  env: any;
  title: string;
  description: string;
  canonicalUrl: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  ogImageWidth?: number;
  ogImageHeight?: number;
  ogImageAlt?: string;
  ogImageType?: string;
  robots?: string;
  schemaId?: string;
  schemaGraph: Record<string, unknown>;
  ssrBodyHtml: string;
  preloadScript?: string;
  status?: number;
  cacheControl?: string;
}

function buildStandaloneFallbackHtml(options: RenderSsrPageOptions): string {
  const {
    title,
    description,
    canonicalUrl,
    ogType = 'website',
    ogImage = `${SITE_ORIGIN}/og-image.svg`,
    ogImageAlt = title,
    robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    schemaId = 'route-structured-data',
    schemaGraph,
    ssrBodyHtml,
  } = options;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="google-adsense-account" content="ca-pub-5760843724020240" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <meta name="robots" content="${escapeHtml(robots)}" />
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
  <meta property="og:type" content="${escapeHtml(ogType)}" />
  <meta property="og:site_name" content="FreshCommits" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
  <meta property="og:image" content="${escapeHtml(ogImage)}" />
  <meta property="og:image:alt" content="${escapeHtml(ogImageAlt)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  <meta name="twitter:image" content="${escapeHtml(ogImage)}" />
  <meta name="twitter:image:alt" content="${escapeHtml(ogImageAlt)}" />
  <script id="${escapeHtml(schemaId)}" type="application/ld+json">
${safeJsonForScript(schemaGraph)}
  </script>
</head>
<body style="background:#F0F8FF;margin:0;font-family:system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#202124;">
  <div id="root">${ssrBodyHtml}</div>
</body>
</html>`;
}

export async function renderSsrPage(options: RenderSsrPageOptions): Promise<Response> {
  const {
    request,
    env,
    title,
    description,
    canonicalUrl,
    ogType = 'website',
    ogImage,
    ogImageWidth,
    ogImageHeight,
    ogImageAlt,
    ogImageType,
    robots,
    schemaId = 'route-structured-data',
    schemaGraph,
    ssrBodyHtml,
    preloadScript,
    status = 200,
    cacheControl = 'public, max-age=1800',
  } = options;

  const headers: Record<string, string> = {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': cacheControl,
  };
  if (robots && robots.includes('noindex')) {
    headers['X-Robots-Tag'] = robots;
  }

  const schemaJson = safeJsonForScript(schemaGraph);
  const schemaBlock = `<script id="${escapeHtml(schemaId)}" type="application/ld+json">\n${schemaJson}\n    </script>${
    preloadScript ? `\n    <script>${preloadScript}</script>` : ''
  }`;

  if (env?.ASSETS) {
    try {
      const spaRes = await env.ASSETS.fetch(new Request(new URL('/index.html', request.url)));
      if (spaRes.ok) {
        let html = await spaRes.text();

        html = html
          .replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(title)}</title>`)
          .replace(
            /<meta\s+name=["']description["'][^>]*>/i,
            () => `<meta name="description" content="${escapeHtml(description)}" />`
          )
          .replace(
            /<link\s+rel=["']canonical["'][^>]*>/i,
            () => `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`
          )
          .replace(
            /<meta\s+property=["']og:type["'][^>]*>/i,
            () => `<meta property="og:type" content="${escapeHtml(ogType)}" />`
          )
          .replace(
            /<meta\s+property=["']og:title["'][^>]*>/i,
            () => `<meta property="og:title" content="${escapeHtml(title)}" />`
          )
          .replace(
            /<meta\s+property=["']og:description["'][^>]*>/i,
            () => `<meta property="og:description" content="${escapeHtml(description)}" />`
          )
          .replace(
            /<meta\s+property=["']og:url["'][^>]*>/i,
            () => `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`
          )
          .replace(
            /<meta\s+name=["']twitter:title["'][^>]*>/i,
            () => `<meta name="twitter:title" content="${escapeHtml(title)}" />`
          )
          .replace(
            /<meta\s+name=["']twitter:description["'][^>]*>/i,
            () => `<meta name="twitter:description" content="${escapeHtml(description)}" />`
          );

        if (ogImage) {
          const safeAlt = escapeHtml(ogImageAlt || title);
          html = html
            .replace(
              /<meta\s+property=["']og:image["'][^>]*>/i,
              () => `<meta property="og:image" content="${escapeHtml(ogImage)}" />`
            )
            .replace(
              /<meta\s+property=["']og:image:secure_url["'][^>]*>/i,
              () => `<meta property="og:image:secure_url" content="${escapeHtml(ogImage)}" />`
            )
            .replace(
              /<meta\s+property=["']og:image:type["'][^>]*>/i,
              () => `<meta property="og:image:type" content="${escapeHtml(ogImageType || 'image/jpeg')}" />`
            )
            .replace(
              /<meta\s+property=["']og:image:width["'][^>]*>/i,
              () => `<meta property="og:image:width" content="${escapeHtml(ogImageWidth || 1376)}" />`
            )
            .replace(
              /<meta\s+property=["']og:image:height["'][^>]*>/i,
              () => `<meta property="og:image:height" content="${escapeHtml(ogImageHeight || 768)}" />`
            )
            .replace(
              /<meta\s+property=["']og:image:alt["'][^>]*>/i,
              () => `<meta property="og:image:alt" content="${safeAlt}" />`
            )
            .replace(
              /<meta\s+name=["']twitter:image["'][^>]*>/i,
              () => `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`
            )
            .replace(
              /<meta\s+name=["']twitter:image:alt["'][^>]*>/i,
              () => `<meta name="twitter:image:alt" content="${safeAlt}" />`
            );
        }

        if (robots) {
          html = html.replace(
            /<meta\s+name=["']robots["'][^>]*>/i,
            () => `<meta name="robots" content="${escapeHtml(robots)}" />`
          );
        }

        // Replace default homepage WebSite JSON-LD with route-specific @graph JSON-LD
        html = html.replace(
          /<script\s+id=["']default-website-schema["'][^>]*>[\s\S]*?<\/script>/i,
          () => schemaBlock
        );

        // Replace initial #root shell AND remove homepage <noscript> fallback so SSR routes stay 100% focused & lightweight
        const rootAndNoscriptRegex =
          /<div\s+id=["']root["']>[\s\S]*?<\/div>\s*<!--\s*Crawlable[\s\S]*?<\/noscript>/i;
        if (rootAndNoscriptRegex.test(html)) {
          html = html.replace(rootAndNoscriptRegex, () => `<div id="root">${ssrBodyHtml}</div>`);
        } else {
          html = html.replace(
            /<div\s+id=["']root["']>[\s\S]*?<\/div>\s*(?=<!--\s*Crawlable|<script)/i,
            () => `<div id="root">${ssrBodyHtml}</div>\n\n    `
          );
        }

        return new Response(html, { status, headers });
      }
    } catch {
      // Fall through to standalone semantic HTML if ASSETS fetch fails
    }
  }

  return new Response(buildStandaloneFallbackHtml(options), { status, headers });
}
