import {
  SITE_ORIGIN,
  escapeHtml,
  renderSiteHeaderNav,
  renderSiteFooter,
  renderSsrPage,
} from '../src/utils/ssrHelpers';

interface CompanyRollup {
  name: string;
  count: number;
  stemOpt: boolean;
  atsProvider?: string;
}

async function loadCompanyRollups(requestUrl: string, env: any): Promise<CompanyRollup[]> {
  try {
    if (env?.ASSETS) {
      const res = await env.ASSETS.fetch(new Request(new URL('/data/jobs.json', requestUrl)));
      if (res.ok) {
        const list = await res.json();
        if (Array.isArray(list)) {
          const map = new Map<string, CompanyRollup>();
          for (const j of list) {
            if (!j || !j.company || (j.status && j.status !== 'ACTIVE')) continue;
            const key = String(j.company).trim();
            const existing = map.get(key) || {
              name: key,
              count: 0,
              stemOpt: false,
              atsProvider: j.atsProvider,
            };
            existing.count += 1;
            if (j.stemOptEVerified || j.eVerify) existing.stemOpt = true;
            if (!existing.atsProvider && j.atsProvider) existing.atsProvider = j.atsProvider;
            map.set(key, existing);
          }
          return Array.from(map.values()).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
        }
      }
    }
  } catch {
    // Ignore asset errors
  }
  return [];
}

export const onRequest: any = async (context: any) => {
  const { request, env } = context;
  const companies = await loadCompanyRollups(request.url, env);
  const canonicalUrl = `${SITE_ORIGIN}/companies`;

  const titleText = 'Tech Employer Career Hubs & 0–2 YoE Hiring Benchmarks | FreshCommits';
  const metaDesc = `Explore ${companies.length || 50}+ verified tech employers hiring entry-level and new grad software engineers (0–2 YoE), including direct ATS pipelines, STEM OPT E-Verify status, and compensation bands.`;

  const listHtml = companies
    .slice(0, 60)
    .map(
      (c) => `<li style="background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;padding:14px 16px;list-style:none;">
  <strong style="font-size:16px;color:#0f172a;">${escapeHtml(c.name)}</strong>
  <p style="margin:6px 0 0 0;font-size:13px;color:#475569;">
    ${c.count} active 0–2 YoE role${c.count === 1 ? '' : 's'}${c.atsProvider ? ` &middot; ${escapeHtml(c.atsProvider)} ATS` : ''}${c.stemOpt ? ' &middot; STEM OPT E-Verify' : ''}
  </p>
</li>`
    )
    .join('\n');

  const ssrBodyHtml = `${renderSiteHeaderNav('/companies')}
<main style="max-width:1000px;margin:0 auto;padding:36px 24px;">
  <nav aria-label="Breadcrumb" style="font-size:13px;color:#64748b;margin-bottom:16px;">
    <a href="/" style="color:#1a73e8;text-decoration:none;">Home</a> &gt; <span>Companies</span>
  </nav>
  <header style="margin-bottom:28px;">
    <h1 style="font-size:32px;font-weight:800;color:#0f172a;margin:0 0 12px 0;line-height:1.2;">Tech Employer Career Hubs &amp; Salary Benchmarks</h1>
    <p style="font-size:16px;color:#475569;margin:0;line-height:1.65;">
      Verified early-career hiring portals across ${companies.length || 50}+ engineering organizations actively recruiting 0–2 YoE software engineers, university graduates, and interns.
    </p>
  </header>
  <section aria-label="Verified Hiring Companies">
    <ul style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;padding:0;margin:0 0 32px 0;">
      ${listHtml}
    </ul>
  </section>
  <section style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:20px 24px;">
    <h2 style="font-size:20px;font-weight:700;color:#0f172a;margin:0 0 10px 0;">Employer Recruiting Deep-Dives</h2>
    <ul style="margin:0;padding-left:20px;line-height:1.75;">
      <li><a href="/insights/faang-big-tech-zero-experience-employers-2026" style="color:#1a73e8;font-weight:600;text-decoration:none;">Big Tech &amp; FAANG Zero-Experience New Grad Hiring Guide</a></li>
      <li><a href="/insights/unicorns-fintech-early-career-hiring-2026" style="color:#1a73e8;font-weight:600;text-decoration:none;">Unicorns &amp; High-Growth Fintech Early-Career Hiring Breakdown</a></li>
      <li><a href="/insights/remote-scale-up-early-career-hiring-2026" style="color:#1a73e8;font-weight:600;text-decoration:none;">Remote Scale-Ups Hiring Junior Software Engineers</a></li>
    </ul>
  </section>
</main>
${renderSiteFooter()}`;

  const schemaGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonicalUrl}#collection`,
        name: 'Tech Employer Career Hubs & Salary Benchmarks',
        description: metaDesc,
        url: canonicalUrl,
        inLanguage: 'en-US',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Companies', item: canonicalUrl },
        ],
      },
    ],
  };

  return renderSsrPage({
    request,
    env,
    title: titleText,
    description: metaDesc,
    canonicalUrl,
    schemaId: 'companies-hub-schema',
    schemaGraph,
    ssrBodyHtml,
  });
};
