import {
  SITE_ORIGIN,
  renderSiteHeaderNav,
  renderSiteFooter,
  renderSsrPage,
} from '../src/utils/ssrHelpers';

export const onRequest: any = async (context: any) => {
  const { request, env } = context;
  const canonicalUrl = `${SITE_ORIGIN}/career-tools`;
  const titleText = 'Entry-Level SWE Interactive Career Tools & Calculators | FreshCommits';
  const metaDesc =
    'Free interactive tools for 0–2 YoE software engineers: Total Compensation & RSU Offer Calculator, ATS Resume Keyword Matcher, Behavioral STAR Story Builder, and Interview Readiness Audit.';

  const ssrBodyHtml = `${renderSiteHeaderNav('/career-tools')}
<main style="max-width:960px;margin:0 auto;padding:36px 24px;background:#ffffff;">
  <nav aria-label="Breadcrumb" style="font-size:13px;color:#64748b;margin-bottom:16px;">
    <a href="/" style="color:#1a73e8;text-decoration:none;">Home</a> &gt; <span>Career Tools</span>
  </nav>

  <header style="border-bottom:1px solid #e2e8f0;padding-bottom:22px;margin-bottom:28px;">
    <h1 style="font-size:32px;font-weight:800;color:#0f172a;margin:0 0 12px 0;line-height:1.2;">Entry-Level SWE Interactive Career Tools</h1>
    <p style="font-size:16px;color:#475569;margin:0;line-height:1.65;">
      Zero-paywall engineering career calculators and screening diagnostics built specifically for computer science new grads, junior developers, and career switchers (0–2 YoE).
    </p>
  </header>

  <section style="display:grid;gap:18px;margin-bottom:32px;">
    <article style="border:1px solid #e2e8f0;border-radius:12px;padding:20px;">
      <h2 style="font-size:20px;font-weight:700;color:#0f172a;margin:0 0 8px 0;">Total Compensation, RSU &amp; Take-Home Offer Calculator</h2>
      <p style="margin:0;font-size:15px;color:#475569;line-height:1.65;">
        Compare competing junior SWE offers across US tech hubs by modeling base salary, 4-year RSU vesting schedules, sign-on bonuses, federal/state tax brackets, and cost-of-living adjustments.
      </p>
    </article>

    <article style="border:1px solid #e2e8f0;border-radius:12px;padding:20px;">
      <h2 style="font-size:20px;font-weight:700;color:#0f172a;margin:0 0 8px 0;">ATS Resume Keyword &amp; Bullet Impact Checker</h2>
      <p style="margin:0;font-size:15px;color:#475569;line-height:1.65;">
        Audit your software engineering resume against live Greenhouse, Ashby, and Workday job descriptions to catch missing technical stack keywords and rewrite weak bullets into quantified XYZ statements.
      </p>
    </article>

    <article style="border:1px solid #e2e8f0;border-radius:12px;padding:20px;">
      <h2 style="font-size:20px;font-weight:700;color:#0f172a;margin:0 0 8px 0;">Behavioral Interview STAR Story &amp; Outreach Generator</h2>
      <p style="margin:0;font-size:15px;color:#475569;line-height:1.65;">
        Structure concise engineering conflict, debugging, and ownership stories for hiring manager rounds and draft high-response cold outreach notes.
      </p>
    </article>

    <article style="border:1px solid #e2e8f0;border-radius:12px;padding:20px;">
      <h2 style="font-size:20px;font-weight:700;color:#0f172a;margin:0 0 8px 0;">Commercial Readiness &amp; Portfolio Auditor</h2>
      <p style="margin:0;font-size:15px;color:#475569;line-height:1.65;">
        Score your GitHub repositories, automated test coverage, deployment reliability, and documentation against real US junior SWE hiring committee rubrics.
      </p>
    </article>
  </section>

  <p style="margin:0;font-size:15px;">
    Ready to apply? <a href="/jobs" style="color:#1a73e8;font-weight:700;text-decoration:none;">Browse live 0–2 YoE software engineering jobs &rarr;</a>
  </p>
</main>
${renderSiteFooter()}`;

  const schemaGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `${canonicalUrl}#app`,
        name: 'FreshCommits Entry-Level SWE Interactive Career Tools',
        description: metaDesc,
        url: canonicalUrl,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Career Tools', item: canonicalUrl },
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
    schemaId: 'career-tools-schema',
    schemaGraph,
    ssrBodyHtml,
  });
};
