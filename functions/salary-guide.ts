import {
  SITE_ORIGIN,
  renderSiteHeaderNav,
  renderSiteFooter,
  renderSsrPage,
} from '../src/utils/ssrHelpers';

export const onRequest: any = async (context: any) => {
  const { request, env } = context;
  const canonicalUrl = `${SITE_ORIGIN}/salary-guide`;
  const titleText = '2026–2027 Entry-Level & Junior SWE Salary Index (0–2 YoE) | FreshCommits';
  const metaDesc =
    'Verified US and global 0–2 YoE software engineer salary benchmarks by employer tier, metro hub, base salary, and RSU equity based on CA SB 1162, NY S9427A, and live ATS pay disclosures.';

  const ssrBodyHtml = `${renderSiteHeaderNav('/salary-guide')}
<main style="max-width:960px;margin:0 auto;padding:36px 24px;background:#ffffff;">
  <nav aria-label="Breadcrumb" style="font-size:13px;color:#64748b;margin-bottom:16px;">
    <a href="/" style="color:#1a73e8;text-decoration:none;">Home</a> &gt; <span>Salary Guide</span>
  </nav>

  <header style="border-bottom:1px solid #e2e8f0;padding-bottom:22px;margin-bottom:28px;">
    <h1 style="font-size:32px;font-weight:800;color:#0f172a;margin:0 0 12px 0;line-height:1.2;">2026–2027 Global Junior SWE Salary Index</h1>
    <p style="font-size:16px;color:#475569;margin:0;line-height:1.65;">
      Verified entry-level (0–2 YoE) software engineering compensation bands compiled from direct ATS job requisitions subject to statutory pay-transparency laws (California SB 1162, New York S9427A, Washington RCW 49.58.110, Colorado EPEWA).
    </p>
  </header>

  <section style="margin-bottom:32px;">
    <h2 style="font-size:22px;font-weight:700;color:#0f172a;margin:0 0 14px 0;">US Entry-Level Software Engineer Compensation by Employer Tier</h2>
    <div style="overflow-x:auto;">
      <table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;">
        <thead>
          <tr>
            <th scope="col" style="text-align:left;padding:10px 12px;background:#f1f5f9;border-bottom:2px solid #cbd5e1;font-size:13px;">Employer Tier</th>
            <th scope="col" style="text-align:left;padding:10px 12px;background:#f1f5f9;border-bottom:2px solid #cbd5e1;font-size:13px;">Disclosed Base Range</th>
            <th scope="col" style="text-align:left;padding:10px 12px;background:#f1f5f9;border-bottom:2px solid #cbd5e1;font-size:13px;">Annual Equity / Bonus</th>
            <th scope="col" style="text-align:left;padding:10px 12px;background:#f1f5f9;border-bottom:2px solid #cbd5e1;font-size:13px;">Typical Total Comp (Year 1)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;">Tier 1 Big Tech &amp; AI Labs (FAANG / Frontier AI)</td>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">$135,000 – $185,000</td>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">$35,000 – $95,000/yr</td>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">$175,000 – $275,000</td>
          </tr>
          <tr>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;">Growth-Stage Fintech &amp; Cloud Unicorns</td>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">$125,000 – $170,000</td>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">$20,000 – $55,000/yr</td>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">$145,000 – $220,000</td>
          </tr>
          <tr>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;">Mid-Market SaaS &amp; Remote Scale-Ups</td>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">$95,000 – $135,000</td>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">$5,000 – $20,000/yr</td>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">$100,000 – $155,000</td>
          </tr>
          <tr>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;">Enterprise, Banking &amp; Defense Engineering</td>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">$82,000 – $118,000</td>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">$5,000 – $15,000/yr</td>
            <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">$88,000 – $130,000</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>

  <section style="margin-bottom:32px;">
    <h2 style="font-size:22px;font-weight:700;color:#0f172a;margin:0 0 12px 0;">Related Compensation &amp; Offer Resources</h2>
    <ul style="padding-left:20px;line-height:1.75;">
      <li><a href="/insights/rsu-base-equity-decoded" style="color:#1a73e8;font-weight:600;text-decoration:none;">RSU vs. Base Salary &amp; Startup Equity Decoded for Entry-Level Engineers</a></li>
      <li><a href="/career-tools" style="color:#1a73e8;font-weight:600;text-decoration:none;">Interactive Take-Home Pay &amp; Total Compensation Calculator</a></li>
      <li><a href="/jobs" style="color:#1a73e8;font-weight:600;text-decoration:none;">Browse Live Entry-Level SWE Jobs with Disclosed Pay Bands</a></li>
    </ul>
  </section>
</main>
${renderSiteFooter()}`;

  const schemaGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        name: titleText,
        description: metaDesc,
        url: canonicalUrl,
        inLanguage: 'en-US',
      },
      {
        '@type': 'Dataset',
        name: 'FreshCommits 2026–2027 Entry-Level Software Engineer Salary Index (0–2 YoE)',
        description: metaDesc,
        url: canonicalUrl,
        creator: {
          '@type': 'Organization',
          name: 'FreshCommits',
          url: SITE_ORIGIN,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Salary Guide', item: canonicalUrl },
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
    schemaId: 'salary-guide-schema',
    schemaGraph,
    ssrBodyHtml,
  });
};
