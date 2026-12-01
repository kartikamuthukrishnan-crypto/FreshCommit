import {
  SITE_ORIGIN,
  escapeHtml,
  truncateText,
  renderSiteHeaderNav,
  renderSiteFooter,
  renderSsrPage,
} from '../../src/utils/ssrHelpers';
import {
  sanitizeJobTitle,
  formatDisclosedSalary,
  resolveWorkMode,
} from '../../src/utils/jobSanitizer';

async function loadActiveJobs(requestUrl: string, env: any): Promise<Record<string, any>[]> {
  try {
    if (env?.ASSETS) {
      const res = await env.ASSETS.fetch(new Request(new URL('/data/jobs.json', requestUrl)));
      if (res.ok) {
        const list = await res.json();
        if (Array.isArray(list)) {
          const todayIso = new Date().toISOString().split('T')[0];
          return list
            .filter((j: any) => {
              if (!j || !j.id || !j.title || !j.company) return false;
              if (j.status && j.status !== 'ACTIVE') return false;
              if (j.validThrough && /^\d{4}-\d{2}-\d{2}$/.test(String(j.validThrough)) && j.validThrough < todayIso) {
                return false;
              }
              return true;
            })
            .sort((a: any, b: any) => String(b.datePosted || '').localeCompare(String(a.datePosted || '')));
        }
      }
    }
  } catch {
    // Ignore asset read errors
  }
  return [];
}

export const onRequest: any = async (context: any) => {
  const { request, env } = context;
  const activeJobs = await loadActiveJobs(request.url, env);
  const canonicalUrl = `${SITE_ORIGIN}/jobs`;

  const totalCount = activeJobs.length;
  const stemOptCount = activeJobs.filter((j) => j.stemOptEVerified || j.eVerify).length;
  const disclosedCount = activeJobs.filter((j) => Boolean(formatDisclosedSalary(j.salary, j.salaryDisclosed))).length;
  const uniqueCompanies = new Set(activeJobs.map((j) => String(j.company || '').trim()).filter(Boolean)).size;

  const titleText = 'Entry-Level & New Grad Software Engineer Jobs (0–2 YoE) | FreshCommits';
  const metaDesc = truncateText(
    `Browse ${totalCount > 0 ? `${totalCount}+ ` : ''}verified entry-level, new grad, and internship software engineering jobs (0–2 YoE) across ${uniqueCompanies || 50}+ employers with direct ATS links and disclosed pay ranges.`,
    160
  );

  const visibleJobs = activeJobs.slice(0, 45);
  const jobCardsHtml = visibleJobs
    .map((job) => {
      const cleanTitle = sanitizeJobTitle(job.title);
      const salaryLabel = formatDisclosedSalary(job.salary, job.salaryDisclosed);
      const workMode = resolveWorkMode(job as any);
      const jobHref = `/job/${encodeURIComponent(job.id)}`;
      return `<article style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:18px 20px;margin-bottom:14px;">
  <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px;margin-bottom:6px;">
    <h2 style="font-size:18px;font-weight:700;margin:0;">
      <a href="${jobHref}" style="color:#0f172a;text-decoration:none;">${escapeHtml(cleanTitle)}</a>
    </h2>
    ${salaryLabel ? `<span style="font-size:14px;font-weight:700;color:#047857;">${escapeHtml(salaryLabel)}</span>` : ''}
  </div>
  <p style="margin:0 0 8px 0;font-size:14px;color:#475569;">
    <strong>${escapeHtml(job.company)}</strong> &middot; ${escapeHtml(job.location || 'United States')} (${escapeHtml(workMode)}) &middot; ${escapeHtml(job.experienceLevel || 'Entry Level')} &middot; Posted ${escapeHtml(job.datePosted || '')}
  </p>
  <p style="margin:0;font-size:13px;">
    <a href="${jobHref}" style="color:#1a73e8;font-weight:600;text-decoration:none;">View Role Details &amp; Direct ATS Link &rarr;</a>
  </p>
</article>`;
    })
    .join('\n');

  const ssrBodyHtml = `${renderSiteHeaderNav('/jobs')}
<main style="max-width:1000px;margin:0 auto;padding:36px 24px;">
  <nav aria-label="Breadcrumb" style="font-size:13px;color:#64748b;margin-bottom:16px;">
    <a href="/" style="color:#1a73e8;text-decoration:none;">Home</a> &gt; <span>All Jobs</span>
  </nav>
  <header style="margin-bottom:28px;">
    <h1 style="font-size:32px;font-weight:800;color:#0f172a;margin:0 0 10px 0;line-height:1.2;">Entry-Level &amp; New Grad Software Engineering Jobs</h1>
    <p style="font-size:16px;color:#475569;margin:0 0 14px 0;line-height:1.6;">
      Curated early-career openings filtered strictly for <strong>0–2 years of experience</strong> with direct employer ATS application links (Greenhouse, Ashby, Lever, SmartRecruiters).
    </p>
    <p style="font-size:14px;color:#334155;margin:0;">
      <strong>${totalCount}</strong> active openings &middot; <strong>${uniqueCompanies}</strong> verified employers &middot; <strong>${disclosedCount}</strong> with disclosed pay &middot; <strong>${stemOptCount}</strong> STEM OPT E-Verify eligible
    </p>
  </header>
  <section aria-label="Active Entry-Level Software Engineering Jobs">
    ${jobCardsHtml || '<p style="color:#475569;">Loading live early-career software engineering requisitions…</p>'}
  </section>
</main>
${renderSiteFooter()}`;

  const schemaGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonicalUrl}#collection`,
        name: 'Entry-Level & New Grad Software Engineering Jobs (0–2 YoE)',
        description: metaDesc,
        url: canonicalUrl,
        inLanguage: 'en-US',
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: totalCount,
          itemListElement: activeJobs.slice(0, 30).map((job, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: `${sanitizeJobTitle(job.title)} at ${job.company}`,
            url: `${SITE_ORIGIN}/job/${encodeURIComponent(job.id)}`,
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'All Jobs', item: canonicalUrl },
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
    schemaId: 'jobs-directory-schema',
    schemaGraph,
    ssrBodyHtml,
  });
};
