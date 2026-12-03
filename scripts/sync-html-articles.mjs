import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const indexHtmlPath = path.join(rootDir, 'index.html');
const articlesJsonPath = path.join(rootDir, 'public', 'data', 'articles.json');

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function syncArticles() {
  console.log('Fetching CAREER_ARTICLES from TypeScript data...');
  const articlesJson = execSync(
    `npx tsx -e 'import { CAREER_ARTICLES } from "./src/data/careerArticles"; console.log(JSON.stringify(CAREER_ARTICLES));'`,
    { cwd: rootDir, maxBuffer: 25 * 1024 * 1024 }
  ).toString();

  const articles = JSON.parse(articlesJson);
  console.log(`Loaded ${articles.length} articles.`);

  // 1. Export full article payloads + extracted FAQs to public/data/articles.json
  //    Used by Cloudflare Pages Functions (/insights, /insights/:id) for zero-latency edge SSR
  //    without bloating index.html across every route.
  const exportedArticles = articles
    .filter((art) => art && art.id)
    .map((art) => {
      const faqs = (art.sections || [])
        .filter(
          (sec) =>
            sec &&
            typeof sec.heading === 'string' &&
            /^Q:\s*/i.test(sec.heading.trim()) &&
            Array.isArray(sec.content) &&
            sec.content.length > 0
        )
        .map((sec) => ({
          q: sec.heading.trim().replace(/^Q:\s*/i, ''),
          a: sec.content.join(' ').trim(),
        }));

      return {
        id: art.id,
        title: art.title,
        subtitle: art.subtitle,
        summary: art.summary,
        tag: art.tag,
        readTime: art.readTime,
        publishedDate: art.publishedDate,
        lastUpdatedDate: art.lastUpdatedDate || art.publishedDate || 'November 2026',
        heroImage: art.heroImage || null,
        highlights: art.highlights || [],
        sections: art.sections || [],
        faqs,
        author: {
          name: art.author.name,
          role: art.author.role,
          shortRole: art.author.shortRole || art.author.role,
          initials: art.author.initials || 'FC',
          linkedinUrl: art.author.linkedinUrl,
          bio: art.author.bio,
          expertise: art.author.expertise || [],
        },
        reviewer: art.reviewer
          ? {
              name: art.reviewer.name,
              role: art.reviewer.role,
              shortRole: art.reviewer.shortRole || art.reviewer.role,
              linkedinUrl: art.reviewer.linkedinUrl,
            }
          : null,
      };
    });

  fs.mkdirSync(path.dirname(articlesJsonPath), { recursive: true });
  fs.writeFileSync(articlesJsonPath, JSON.stringify(exportedArticles), 'utf8');
  const articlesKb = (Buffer.byteLength(JSON.stringify(exportedArticles), 'utf8') / 1024).toFixed(1);
  console.log(`Exported ${exportedArticles.length} full articles to public/data/articles.json (${articlesKb} KB).`);

  // 2. Slim index.html: replace massive inline SYNCHRONOUS_ARTICLES blob (now handled via edge SSR)
  let html = fs.readFileSync(indexHtmlPath, 'utf8');

  const slimArticlesStub = `// Article metadata, canonicals, JSON-LD, and full SSR HTML are served at the edge via functions/insights/[id].ts
          var SYNCHRONOUS_ARTICLES = {};
          function injectArticleSchema() {}`;

  const startMarker = 'var SYNCHRONOUS_ARTICLES =';
  const endMarker = 'var jobId = null;';
  const startIndex = html.indexOf(startMarker);
  const endIndex = html.indexOf(endMarker);

  if (startIndex !== -1 && endIndex !== -1) {
    html = html.slice(0, startIndex) + slimArticlesStub + '\n          ' + html.slice(endIndex);
    console.log('Replaced bloated inline SYNCHRONOUS_ARTICLES block with lightweight stub.');
  } else {
    console.warn('Could not find SYNCHRONOUS_ARTICLES markers in index.html; skipping inline stub update.');
  }

  // 3. Replace bloated 200 KB <noscript> dump with a clean, compact, crawlable semantic homepage overview
  //    (Sub-routes strip <noscript> and render full route-specific SSR HTML inside #root.)
  const featuredGuides = exportedArticles.slice(0, 12);
  const compactNoscript = `<!-- Crawlable Semantic Fallback for Headless Search Engine Crawlers, AdSense Review Bots & Non-JS Visitors -->
    <noscript>
      <header style="padding: 18px 24px; border-bottom: 1px solid #dadce0; background: #ffffff;">
        <div style="max-width: 1120px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 16px;">
          <a href="/" style="text-decoration: none; color: #0f172a; font-size: 22px; font-weight: 800;">Fresh<span style="color: #10b981;">Commits</span> <span style="font-size: 11px; background: #d1fae5; color: #065f46; padding: 2px 8px; border-radius: 9999px; font-weight: 700;">0–2 YoE Verified</span></a>
          <nav aria-label="Primary Navigation" style="display: flex; gap: 18px; font-size: 14px; font-weight: 500; flex-wrap: wrap;">
            <a href="/jobs" style="color: #1a73e8; text-decoration: none; font-weight: 700;">All Jobs</a>
            <a href="/companies" style="color: #3c4043; text-decoration: none;">Companies</a>
            <a href="/salary-guide" style="color: #3c4043; text-decoration: none;">Salary Index</a>
            <a href="/insights" style="color: #3c4043; text-decoration: none;">Career Insights (${exportedArticles.length})</a>
            <a href="/career-tools" style="color: #3c4043; text-decoration: none;">Career Tools</a>
            <a href="/project-blueprints" style="color: #3c4043; text-decoration: none;">Project Blueprints</a>
            <a href="/about/" style="color: #3c4043; text-decoration: none;">About</a>
          </nav>
        </div>
      </header>
      <main style="max-width: 1120px; margin: 0 auto; padding: 40px 24px; font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #202124; line-height: 1.65;">
        <section style="margin-bottom: 40px; border-bottom: 1px solid #dadce0; padding-bottom: 28px;">
          <h1 style="font-size: 36px; font-weight: 800; color: #0f172a; margin: 0 0 12px 0; line-height: 1.2;">Entry-Level, New Grad &amp; Junior Software Engineer Jobs (0–2 YoE)</h1>
          <p style="font-size: 16px; color: #475569; max-width: 820px; margin: 0 0 20px 0;">
            FreshCommits curates verified 0–2 YoE software engineering roles directly from official employer ATS boards (Greenhouse, Ashby, Lever, SmartRecruiters) across US &amp; global tech hubs and remote, with disclosed pay bands and STEM OPT E-Verify markers.
          </p>
          <p style="margin: 0;">
            <a href="/jobs" style="display: inline-block; background: #1a73e8; color: #ffffff; padding: 10px 20px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 14px; margin-right: 12px;">Browse Verified 0–2 YoE Jobs &rarr;</a>
            <a href="/insights" style="display: inline-block; background: #ffffff; color: #0f172a; border: 1px solid #cbd5e1; padding: 10px 20px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 14px;">Explore ${exportedArticles.length} Career Field Guides</a>
          </p>
        </section>

        <section style="margin-bottom: 40px;">
          <h2 style="font-size: 22px; font-weight: 700; color: #0f172a; margin: 0 0 16px 0;">Explore FreshCommits Engineering Hubs</h2>
          <ul style="padding-left: 20px; margin: 0;">
            <li style="margin-bottom: 8px;"><a href="/jobs" style="color: #1a73e8; font-weight: 600; text-decoration: none;">Verified Entry-Level &amp; New Grad Software Engineer Jobs</a> — Live direct-ATS openings updated every 6 hours.</li>
            <li style="margin-bottom: 8px;"><a href="/companies" style="color: #1a73e8; font-weight: 600; text-decoration: none;">Tech Employer Career Hubs</a> — Direct early-career portals, hiring processes, and E-Verify status.</li>
            <li style="margin-bottom: 8px;"><a href="/salary-guide" style="color: #1a73e8; font-weight: 600; text-decoration: none;">2026–2027 Entry-Level SWE Salary Index</a> — Statutory pay-transparency bands by metro hub and company tier.</li>
            <li style="margin-bottom: 8px;"><a href="/career-tools" style="color: #1a73e8; font-weight: 600; text-decoration: none;">Interactive SWE Career Tools</a> — Offer &amp; RSU comparator, ATS resume matcher, and interview calculators.</li>
            <li style="margin-bottom: 8px;"><a href="/project-blueprints" style="color: #1a73e8; font-weight: 600; text-decoration: none;">Production Portfolio Project Blueprints</a> — System architecture specs built to pass senior code reviews.</li>
          </ul>
        </section>

        <section>
          <h2 style="font-size: 22px; font-weight: 700; color: #0f172a; margin: 0 0 16px 0;">Latest Early-Career Engineering Field Guides</h2>
          <ul style="padding-left: 20px; margin: 0 0 16px 0;">
${featuredGuides
  .map(
    (a) =>
      `            <li style="margin-bottom: 10px;"><a href="/insights/${encodeURIComponent(a.id)}" style="color: #1a73e8; font-weight: 600; text-decoration: none;">${escapeHtml(a.title)}</a> <span style="color: #64748b; font-size: 13px;">(${escapeHtml(a.tag)} &middot; ${escapeHtml(a.readTime)})</span></li>`
  )
  .join('\n')}
          </ul>
          <p style="margin: 0;"><a href="/insights" style="color: #1a73e8; font-weight: 700; text-decoration: none;">View all ${exportedArticles.length} peer-reviewed engineering career guides &rarr;</a></p>
        </section>
      </main>
      <footer style="border-top: 1px solid #dadce0; background: #ffffff; padding: 24px; color: #5f6368; font-size: 13px;">
        <div style="max-width: 1120px; margin: 0 auto; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 16px;">
          <span>&copy; 2026 FreshCommits.com &bull; Independent Early-Career Engineering Directory</span>
          <div style="display: flex; gap: 16px; flex-wrap: wrap;">
            <a href="/about/" style="color: #5f6368; text-decoration: none;">About</a>
            <a href="/contact/" style="color: #5f6368; text-decoration: none;">Contact</a>
            <a href="/privacy-policy/" style="color: #5f6368; text-decoration: none;">Privacy Policy</a>
            <a href="/terms/" style="color: #5f6368; text-decoration: none;">Terms</a>
            <a href="/disclaimer/" style="color: #5f6368; text-decoration: none;">Disclaimer</a>
          </div>
        </div>
      </footer>
    </noscript>`;

  const noscriptBlockRegex = /<!--\s*Crawlable[\s\S]*?<\/noscript>/i;
  if (noscriptBlockRegex.test(html)) {
    html = html.replace(noscriptBlockRegex, () => compactNoscript);
    console.log('Replaced bloated <noscript> dump with compact semantic homepage fallback.');
  } else {
    console.warn('Could not find <!-- Crawlable ... </noscript> block in index.html.');
  }

  fs.writeFileSync(indexHtmlPath, html, 'utf8');
  const finalHtmlKb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
  console.log(`Successfully updated index.html (${finalHtmlKb} KB) and public/data/articles.json (${articlesKb} KB)!`);
}

syncArticles().catch((err) => {
  console.error('Error syncing articles:', err);
  process.exit(1);
});
