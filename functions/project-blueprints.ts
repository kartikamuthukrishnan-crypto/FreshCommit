import {
  SITE_ORIGIN,
  renderSiteHeaderNav,
  renderSiteFooter,
  renderSsrPage,
} from '../src/utils/ssrHelpers';

export const onRequest: any = async (context: any) => {
  const { request, env } = context;
  const canonicalUrl = `${SITE_ORIGIN}/project-blueprints`;
  const titleText = 'Production SWE Portfolio Project Blueprints (0–2 YoE) | FreshCommits';
  const metaDesc =
    'Four production-grade software engineering portfolio blueprints engineered to pass senior code reviews: Webhook Ingestion Engine, Sub-Second Search UI, Containerized CI/CD Microservice, and Real-Time Telemetry Pipeline.';

  const blueprints = [
    {
      title: 'The High-Throughput Webhook Ingestion Engine',
      subtitle: 'Idempotent transaction receiver with sliding-window rate limiting & dead letter queues',
      milestones: [
        'Cryptographic Signature Verification Middleware',
        'Redis Sliding-Window Rate Limiter',
        'Atomic Idempotency Guard in PostgreSQL',
        'Exponential Backoff Worker with Dead Letter Queue',
        'Automated Test Suite & Docker Compose Setup',
      ],
    },
    {
      title: 'The Sub-Second Search & Optimistic UI Engine',
      subtitle: 'High-speed searchable catalog with AbortController race mitigation & zero layout shift',
      milestones: [
        'Asynchronous Race Condition Defense with AbortController',
        'Client-Side LRU Memory Cache',
        'Optimistic Action Mutation with Error Rollback',
        'DOM Virtualization for 10,000+ Items at 60 FPS',
        'WCAG 2.1 AA Keyboard Traversal & ARIA Combobox',
      ],
    },
    {
      title: 'Production Microservice with Automated CI/CD & Docker',
      subtitle: 'Multi-stage containerized app with GitHub Actions quality gates and zero-downtime health probes',
      milestones: [
        'Multi-Stage Docker Build Optimization',
        'Automated GitHub Actions CI Workflow',
        'Zero-Downtime Health Probes (/healthz & /readyz)',
        'Strict Environment Variable Configuration Hygiene',
        'Live Deployment with SSL & GitHub Readme Architecture Badge',
      ],
    },
    {
      title: 'The Real-Time Telemetry Pipeline with Schema Validation & DLQ',
      subtitle: 'High-throughput event ingestion with Pydantic contracts and automated data corruption quarantine',
      milestones: [
        'Strict Data Contract Validation Model',
        'Dead Letter Queue (DLQ) Quarantine Mechanism',
        'Partitioned Storage & Compound Indexing',
        'Automated Materialized View Refresh',
        'Data Quality Healthcheck & Alerting Script',
      ],
    },
  ];

  const cardsHtml = blueprints
    .map(
      (bp) => `<article style="border:1px solid #e2e8f0;border-radius:12px;padding:22px;margin-bottom:18px;background:#ffffff;">
  <h2 style="font-size:21px;font-weight:700;color:#0f172a;margin:0 0 6px 0;">${bp.title}</h2>
  <p style="font-size:15px;color:#475569;margin:0 0 12px 0;">${bp.subtitle}</p>
  <ul style="margin:0;padding-left:20px;color:#334155;font-size:14px;line-height:1.7;">
    ${bp.milestones.map((m) => `<li>${m}</li>`).join('')}
  </ul>
</article>`
    )
    .join('\n');

  const ssrBodyHtml = `${renderSiteHeaderNav('/project-blueprints')}
<main style="max-width:960px;margin:0 auto;padding:36px 24px;">
  <nav aria-label="Breadcrumb" style="font-size:13px;color:#64748b;margin-bottom:16px;">
    <a href="/" style="color:#1a73e8;text-decoration:none;">Home</a> &gt; <span>Project Blueprints</span>
  </nav>
  <header style="margin-bottom:28px;">
    <h1 style="font-size:32px;font-weight:800;color:#0f172a;margin:0 0 12px 0;line-height:1.2;">Production Portfolio Project Blueprints for 0–2 YoE Engineers</h1>
    <p style="font-size:16px;color:#475569;margin:0;line-height:1.65;">
      Replace generic tutorial clones with production-grade architecture specs featuring idempotency, rate limiting, CI/CD pipelines, and measurable performance metrics that pass senior hiring committee reviews.
    </p>
  </header>
  <section aria-label="Portfolio Project Blueprints">
    ${cardsHtml}
  </section>
  <p style="margin-top:24px;font-size:15px;">
    Pair these blueprints with our <a href="/insights/standout-portfolio-architecture" style="color:#1a73e8;font-weight:600;text-decoration:none;">Standout Portfolio Architecture Guide</a> or <a href="/jobs" style="color:#1a73e8;font-weight:600;text-decoration:none;">browse active 0–2 YoE jobs</a>.
  </p>
</main>
${renderSiteFooter()}`;

  const schemaGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonicalUrl}#collection`,
        name: 'Production Portfolio Project Blueprints for 0–2 YoE Engineers',
        description: metaDesc,
        url: canonicalUrl,
        inLanguage: 'en-US',
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: blueprints.length,
          itemListElement: blueprints.map((bp, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: bp.title,
            description: bp.subtitle,
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Project Blueprints', item: canonicalUrl },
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
    schemaId: 'project-blueprints-schema',
    schemaGraph,
    ssrBodyHtml,
  });
};
