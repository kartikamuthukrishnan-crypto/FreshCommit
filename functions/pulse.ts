import {
  SITE_ORIGIN,
  renderSiteHeaderNav,
  renderSiteFooter,
  renderSsrPage,
  escapeHtml,
} from '../src/utils/ssrHelpers';

export const onRequest: any = async (context: any) => {
  const { request, env } = context;
  const canonicalUrl = `${SITE_ORIGIN}/pulse`;

  let pulse: any = null;
  if (env?.ASSETS) {
    try {
      const pulseRes = await env.ASSETS.fetch(new Request(new URL('/data/pulse.json', request.url)));
      if (pulseRes.ok) pulse = await pulseRes.json();
    } catch {
      pulse = null;
    }
  }

  const weekLabel = pulse?.weekLabel || 'Weekly Snapshot';
  const isoWeek = pulse?.isoWeek || '';
  const activeJobs = pulse?.kpis?.activeJobs ?? 0;
  const employers = pulse?.kpis?.uniqueEmployers ?? 0;
  const payShare = pulse?.kpis?.disclosedPaySharePct ?? 0;
  const payCount = pulse?.kpis?.disclosedPayCount ?? 0;
  const medianMid = pulse?.kpis?.overallMedianBaseMidpoint
    ? `$${Math.round(pulse.kpis.overallMedianBaseMidpoint).toLocaleString('en-US')}`
    : 'N/A';

  const titleText = isoWeek
    ? `FreshCommits Weekly SWE & Hiring Pulse (${isoWeek})`
    : 'FreshCommits Weekly SWE & Hiring Pulse';
  const metaDesc = pulse
    ? `Live ${weekLabel} US 0–2 YoE software engineering hiring pulse across ${activeJobs} active direct-ATS postings and ${employers} employers (${payShare}% pay disclosed, median base midpoint ${medianMid}).`
    : 'Live weekly US 0–2 YoE software engineering hiring intelligence derived strictly from active direct-ATS job postings.';

  const topTechRows = (pulse?.techStack || [])
    .slice(0, 10)
    .map(
      (t: any) =>
        `<tr><td style="padding:8px 12px;border-bottom:1px solid #e8eaed;">${escapeHtml(t.label)}</td><td style="padding:8px 12px;border-bottom:1px solid #e8eaed;">${escapeHtml(t.groupLabel)}</td><td style="padding:8px 12px;border-bottom:1px solid #e8eaed;text-align:right;">${escapeHtml(t.count)} (${escapeHtml(t.sharePct)}%)</td></tr>`
    )
    .join('');

  const topEmployerRows = (pulse?.topEmployers || [])
    .slice(0, 10)
    .map(
      (e: any) =>
        `<tr><td style="padding:8px 12px;border-bottom:1px solid #e8eaed;font-weight:600;">${escapeHtml(e.company)}</td><td style="padding:8px 12px;border-bottom:1px solid #e8eaed;">${escapeHtml(e.atsProvider || 'Direct')}</td><td style="padding:8px 12px;border-bottom:1px solid #e8eaed;text-align:right;">${escapeHtml(e.activeCount)}</td></tr>`
    )
    .join('');

  const ssrBodyHtml = `${renderSiteHeaderNav('/pulse')}
<main style="max-width:1040px;margin:0 auto;padding:36px 24px;background:#ffffff;">
  <nav aria-label="Breadcrumb" style="font-size:13px;color:#5f6368;margin-bottom:16px;">
    <a href="/" style="color:#1a73e8;text-decoration:none;">Home</a> &gt; <span>Hiring Pulse</span>
  </nav>
  <header style="border-bottom:1px solid #dadce0;padding-bottom:20px;margin-bottom:24px;">
    <p style="font-size:13px;color:#5f6368;margin:0 0 8px 0;">${escapeHtml(weekLabel)}${isoWeek ? ` (${escapeHtml(isoWeek)})` : ''}${pulse?.syncDate ? ` &middot; Synced ${escapeHtml(pulse.syncDate)}` : ''}</p>
    <h1 style="font-size:32px;font-weight:700;color:#202124;margin:0 0 10px 0;">FreshCommits Weekly SWE &amp; Hiring Pulse</h1>
    <p style="font-size:16px;color:#5f6368;margin:0;line-height:1.6;">${escapeHtml(metaDesc)}</p>
  </header>
  ${
    pulse
      ? `<section style="margin-bottom:28px;">
    <h2 style="font-size:20px;font-weight:700;color:#202124;margin:0 0 12px 0;">Headline Metrics</h2>
    <ul style="padding-left:20px;line-height:1.8;color:#3c4043;">
      <li>Active 0–2 YoE roles: <strong>${escapeHtml(activeJobs)}</strong></li>
      <li>Unique employers: <strong>${escapeHtml(employers)}</strong></li>
      <li>Disclosed annual base pay share: <strong>${escapeHtml(payShare)}%</strong> (n=${escapeHtml(payCount)})</li>
      <li>Median posted annual base midpoint: <strong>${escapeHtml(medianMid)}</strong> (n=${escapeHtml(payCount)})</li>
      <li>Work mode split: Remote ${escapeHtml(pulse.kpis.workMode.remote.pct)}% &middot; Hybrid ${escapeHtml(pulse.kpis.workMode.hybrid.pct)}% &middot; On-site ${escapeHtml(pulse.kpis.workMode.onsite.pct)}%</li>
    </ul>
  </section>
  <section style="margin-bottom:28px;">
    <h2 style="font-size:20px;font-weight:700;color:#202124;margin:0 0 12px 0;">Top Tech Stack Demand</h2>
    <table style="width:100%;border-collapse:collapse;border:1px solid #dadce0;">
      <thead><tr style="background:#f8f9fa;"><th style="text-align:left;padding:8px 12px;border-bottom:1px solid #dadce0;">Technology</th><th style="text-align:left;padding:8px 12px;border-bottom:1px solid #dadce0;">Category</th><th style="text-align:right;padding:8px 12px;border-bottom:1px solid #dadce0;">Mentions</th></tr></thead>
      <tbody>${topTechRows}</tbody>
    </table>
  </section>
  <section style="margin-bottom:28px;">
    <h2 style="font-size:20px;font-weight:700;color:#202124;margin:0 0 12px 0;">Top Active Employers</h2>
    <table style="width:100%;border-collapse:collapse;border:1px solid #dadce0;">
      <thead><tr style="background:#f8f9fa;"><th style="text-align:left;padding:8px 12px;border-bottom:1px solid #dadce0;">Employer</th><th style="text-align:left;padding:8px 12px;border-bottom:1px solid #dadce0;">ATS</th><th style="text-align:right;padding:8px 12px;border-bottom:1px solid #dadce0;">Active Roles</th></tr></thead>
      <tbody>${topEmployerRows}</tbody>
    </table>
  </section>`
      : ''
  }
  <p style="font-size:14px;"><a href="/jobs" style="color:#1a73e8;font-weight:600;text-decoration:none;">Browse all verified active jobs &rarr;</a></p>
  <noscript><p>FreshCommits Weekly SWE &amp; Hiring Pulse summarizes ${escapeHtml(activeJobs)} active US 0–2 YoE engineering postings across ${escapeHtml(employers)} employers. Enable JavaScript for interactive tech-stack filters, compensation band charts, and CSV export.</p></noscript>
</main>
${renderSiteFooter()}`;

  const schemaGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Dataset',
        name: titleText,
        description: metaDesc,
        url: canonicalUrl,
        temporalCoverage: pulse?.dateRange
          ? `${pulse.dateRange.earliestPosted}/${pulse.dateRange.latestPosted}`
          : undefined,
        dateModified: pulse?.generatedAt,
        license: 'https://creativecommons.org/licenses/by/4.0/',
        creator: {
          '@type': 'Organization',
          name: 'FreshCommits',
          url: SITE_ORIGIN,
        },
        distribution: {
          '@type': 'DataDownload',
          encodingFormat: 'application/json',
          contentUrl: `${SITE_ORIGIN}/data/pulse.json`,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Hiring Pulse', item: canonicalUrl },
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
    schemaId: 'pulse-structured-data',
    schemaGraph,
    ssrBodyHtml,
  });
};
