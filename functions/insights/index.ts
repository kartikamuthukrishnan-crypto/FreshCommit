import {
  SITE_ORIGIN,
  escapeHtml,
  truncateText,
  renderSiteHeaderNav,
  renderSiteFooter,
  renderSsrPage,
} from '../../src/utils/ssrHelpers';

interface ArticleSummary {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  tag: string;
  readTime: string;
  publishedDate: string;
  lastUpdatedDate?: string;
  author: {
    name: string;
    shortRole?: string;
    role: string;
  };
}

async function loadArticles(requestUrl: string, env: any): Promise<ArticleSummary[]> {
  try {
    if (env?.ASSETS) {
      const res = await env.ASSETS.fetch(new Request(new URL('/data/articles.json', requestUrl)));
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) return data as ArticleSummary[];
      }
    }
  } catch {
    // Ignore asset read errors
  }
  return [];
}

export const onRequest: any = async (context: any) => {
  const { request, env } = context;
  const articles = await loadArticles(request.url, env);
  const canonicalUrl = `${SITE_ORIGIN}/insights`;
  const count = articles.length || 57;

  const titleText = `Engineering Career Guides & Technical Field Notes (${count} Guides) | FreshCommits`;
  const metaDesc = `Browse ${count} peer-reviewed US entry-level software engineering guides covering ATS resumes, OA prep, system design, salary negotiation, STEM OPT, and employment gap recovery.`;

  const cardsHtml = articles
    .map(
      (a) => `<article style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:20px;margin-bottom:16px;">
  <p style="margin:0 0 6px 0;font-size:12px;font-weight:700;color:#047857;text-transform:uppercase;">
    ${escapeHtml(a.tag)} &middot; ${escapeHtml(a.readTime)} &middot; ${escapeHtml(a.lastUpdatedDate || a.publishedDate)}
  </p>
  <h2 style="font-size:19px;font-weight:700;margin:0 0 8px 0;line-height:1.35;">
    <a href="/insights/${encodeURIComponent(a.id)}" style="color:#0f172a;text-decoration:none;">${escapeHtml(a.title)}</a>
  </h2>
  <p style="margin:0 0 12px 0;font-size:14px;color:#475569;line-height:1.6;">${escapeHtml(truncateText(a.subtitle || a.summary, 220))}</p>
  <p style="margin:0;font-size:13px;color:#64748b;">
    By <strong>${escapeHtml(a.author?.name || 'FreshCommits Editorial')}</strong> (${escapeHtml(a.author?.shortRole || a.author?.role || 'Engineering Editor')})
    &middot; <a href="/insights/${encodeURIComponent(a.id)}" style="color:#1a73e8;font-weight:600;text-decoration:none;">Read Full Guide &rarr;</a>
  </p>
</article>`
    )
    .join('\n');

  const ssrBodyHtml = `${renderSiteHeaderNav('/insights')}
<main style="max-width:960px;margin:0 auto;padding:36px 24px;">
  <nav aria-label="Breadcrumb" style="font-size:13px;color:#64748b;margin-bottom:16px;">
    <a href="/" style="color:#1a73e8;text-decoration:none;">Home</a> &gt; <span>Career Insights</span>
  </nav>
  <header style="margin-bottom:28px;">
    <h1 style="font-size:32px;font-weight:800;color:#0f172a;margin:0 0 12px 0;line-height:1.2;">Engineering Career Guides &amp; Practical Field Notes</h1>
    <p style="font-size:16px;color:#475569;margin:0;line-height:1.65;">
      ${count} peer-reviewed technical field guides authored by engineering leaders and technical recruiters for 0–2 YoE software engineers, CS new grads, and career switchers.
    </p>
  </header>
  <section aria-label="All Career Field Guides">
    ${cardsHtml}
  </section>
</main>
${renderSiteFooter()}`;

  const schemaGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonicalUrl}#collection`,
        name: 'Engineering Career Guides & Practical Field Notes',
        description: metaDesc,
        url: canonicalUrl,
        inLanguage: 'en-US',
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: articles.length,
          itemListElement: articles.slice(0, 60).map((a, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: a.title,
            url: `${SITE_ORIGIN}/insights/${encodeURIComponent(a.id)}`,
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Career Insights', item: canonicalUrl },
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
    schemaId: 'insights-collection-schema',
    schemaGraph,
    ssrBodyHtml,
  });
};
