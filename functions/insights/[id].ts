import {
  SITE_ORIGIN,
  escapeHtml,
  truncateText,
  formatIsoDate,
  renderSiteHeaderNav,
  renderSiteFooter,
  renderSsrPage,
} from '../../src/utils/ssrHelpers';

interface ExportedArticleImage {
  src: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
}

interface ExportedArticle {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  tag: string;
  readTime: string;
  publishedDate: string;
  lastUpdatedDate?: string;
  heroImage?: ExportedArticleImage | null;
  highlights: string[];
  sections: Array<{
    heading: string;
    content: string[];
    image?: ExportedArticleImage;
    codeBlock?: {
      language: string;
      code: string;
      caption?: string;
    };
    table?: {
      headers: string[];
      rows: string[][];
    };
    callout?: {
      type: 'tip' | 'warning' | 'note';
      title: string;
      text: string;
    };
  }>;
  faqs: Array<{ q: string; a: string }>;
  author: {
    name: string;
    role: string;
    shortRole?: string;
    initials?: string;
    linkedinUrl: string;
    bio: string;
    expertise?: string[];
  };
  reviewer?: {
    name: string;
    role: string;
    shortRole?: string;
    linkedinUrl: string;
  } | null;
}

async function loadArticles(requestUrl: string, env: any): Promise<ExportedArticle[]> {
  try {
    if (env?.ASSETS) {
      const res = await env.ASSETS.fetch(new Request(new URL('/data/articles.json', requestUrl)));
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) return data as ExportedArticle[];
      }
    }
  } catch {
    // Ignore asset read errors
  }
  return [];
}

function renderParagraphs(paragraphs: string[]): string {
  return (paragraphs || [])
    .filter((p) => typeof p === 'string' && p.trim().length > 0)
    .map((p) => {
      const trimmed = p.trim();
      const lines = trimmed.split('\n').map((l) => l.trim()).filter(Boolean);
      const isBulletList = lines.length > 1 && lines.every((l) => /^[•\-*]\s+/.test(l));
      const isNumberedList = lines.length > 1 && lines.every((l) => /^\d+\.\s+/.test(l));
      if (isBulletList) {
        return `<ul style="margin:0 0 16px 0;padding-left:22px;color:#334155;line-height:1.7;">${lines
          .map((l) => `<li style="margin-bottom:6px;">${escapeHtml(l.replace(/^[•\-*]\s+/, ''))}</li>`)
          .join('')}</ul>`;
      }
      if (isNumberedList) {
        return `<ol style="margin:0 0 16px 0;padding-left:22px;color:#334155;line-height:1.7;">${lines
          .map((l) => `<li style="margin-bottom:6px;">${escapeHtml(l.replace(/^\d+\.\s+/, ''))}</li>`)
          .join('')}</ol>`;
      }
      return `<p style="margin:0 0 16px 0;color:#334155;line-height:1.75;font-size:16px;">${escapeHtml(trimmed).replace(/\n/g, '<br />')}</p>`;
    })
    .join('');
}

function renderFigure(image: ExportedArticleImage, eager = false): string {
  const width = image.width || 1376;
  const height = image.height || 768;
  const captionHtml = image.caption
    ? `<figcaption style="padding:10px 14px;font-size:13px;color:#475569;background:#f8fafc;border-top:1px solid #e2e8f0;line-height:1.5;">${escapeHtml(image.caption)}</figcaption>`
    : '';
  return `<figure style="margin:24px 0;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;background:#f8fafc;"><img src="${escapeHtml(image.src)}" alt="${escapeHtml(image.alt)}" width="${width}" height="${height}" loading="${eager ? 'eager' : 'lazy'}" decoding="async" referrerpolicy="no-referrer" style="width:100%;height:auto;display:block;" />${captionHtml}</figure>`;
}

function renderArticleSections(sections: ExportedArticle['sections']): string {
  return (sections || [])
    .map((sec) => {
      const paragraphsHtml = renderParagraphs(sec.content || []);
      const imageHtml = sec.image ? renderFigure(sec.image, false) : '';

      let tableHtml = '';
      if (sec.table && Array.isArray(sec.table.headers) && Array.isArray(sec.table.rows)) {
        const ths = sec.table.headers
          .map(
            (h) =>
              `<th scope="col" style="text-align:left;padding:10px 12px;background:#f1f5f9;border-bottom:2px solid #cbd5e1;font-size:13px;font-weight:700;color:#0f172a;">${escapeHtml(h)}</th>`
          )
          .join('');
        const trs = sec.table.rows
          .map(
            (row) =>
              `<tr>${row
                .map(
                  (cell) =>
                    `<td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;font-size:14px;color:#334155;vertical-align:top;">${escapeHtml(cell)}</td>`
                )
                .join('')}</tr>`
          )
          .join('');
        tableHtml = `<div style="overflow-x:auto;margin:20px 0;"><table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;background:#ffffff;"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>`;
      }

      let codeHtml = '';
      if (sec.codeBlock && sec.codeBlock.code) {
        const caption = sec.codeBlock.caption
          ? `<figcaption style="font-size:12px;color:#64748b;margin-top:6px;">${escapeHtml(sec.codeBlock.caption)}</figcaption>`
          : '';
        codeHtml = `<figure style="margin:20px 0;"><pre style="background:#0f172a;color:#e2e8f0;padding:16px;border-radius:10px;overflow-x:auto;font-size:13px;line-height:1.55;"><code>${escapeHtml(sec.codeBlock.code)}</code></pre>${caption}</figure>`;
      }

      let calloutHtml = '';
      if (sec.callout && sec.callout.text) {
        const borderColor =
          sec.callout.type === 'warning' ? '#d97706' : sec.callout.type === 'tip' ? '#059669' : '#2563eb';
        const bgColor =
          sec.callout.type === 'warning' ? '#fffbeb' : sec.callout.type === 'tip' ? '#ecfdf5' : '#eff6ff';
        calloutHtml = `<aside style="margin:20px 0;padding:16px 20px;background:${bgColor};border-left:4px solid ${borderColor};border-radius:8px;"><p style="margin:0 0 6px 0;font-weight:700;color:#0f172a;font-size:14px;">${escapeHtml(sec.callout.title || 'Editorial Note')}</p><p style="margin:0;color:#334155;font-size:14px;line-height:1.65;">${escapeHtml(sec.callout.text).replace(/\n/g, '<br />')}</p></aside>`;
      }

      return `<section style="margin-bottom:32px;">
  <h2 style="font-size:22px;font-weight:800;color:#0f172a;margin:0 0 12px 0;line-height:1.3;">${escapeHtml(sec.heading)}</h2>
  ${paragraphsHtml}${imageHtml}${tableHtml}${codeHtml}${calloutHtml}
</section>`;
    })
    .join('\n');
}

function buildArticleSsrBody(article: ExportedArticle, related: ExportedArticle[]): string {
  const highlightsHtml =
    article.highlights && article.highlights.length > 0
      ? `<section aria-label="Key Takeaways" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:20px 24px;margin:24px 0 32px 0;">
  <h2 style="font-size:16px;font-weight:700;color:#0f172a;margin:0 0 10px 0;">Key Takeaways</h2>
  <ul style="margin:0;padding-left:20px;color:#334155;font-size:15px;line-height:1.65;">
    ${article.highlights.map((h) => `<li style="margin-bottom:6px;">${escapeHtml(h)}</li>`).join('')}
  </ul>
</section>`
      : '';

  const reviewerHtml = article.reviewer
    ? ` &middot; <span>Technically reviewed by <a href="${escapeHtml(article.reviewer.linkedinUrl)}" rel="noopener noreferrer" style="color:#1a73e8;text-decoration:none;font-weight:600;">${escapeHtml(article.reviewer.name)}</a> (${escapeHtml(article.reviewer.shortRole || article.reviewer.role)})</span>`
    : '';

  const relatedHtml =
    related.length > 0
      ? `<section aria-label="Related Career Guides" style="margin-top:40px;padding-top:28px;border-top:1px solid #e2e8f0;">
  <h2 style="font-size:20px;font-weight:700;color:#0f172a;margin:0 0 14px 0;">Related Early-Career Engineering Guides</h2>
  <ul style="margin:0;padding-left:20px;line-height:1.7;">
    ${related
      .map(
        (rel) =>
          `<li style="margin-bottom:8px;"><a href="/insights/${encodeURIComponent(rel.id)}" style="color:#1a73e8;font-weight:600;text-decoration:none;">${escapeHtml(rel.title)}</a> <span style="color:#64748b;font-size:13px;">(${escapeHtml(rel.tag)} &middot; ${escapeHtml(rel.readTime)})</span></li>`
      )
      .join('')}
  </ul>
</section>`
      : '';

  return `${renderSiteHeaderNav('/insights')}
<main style="max-width:860px;margin:0 auto;padding:32px 24px;background:#ffffff;">
  <nav aria-label="Breadcrumb" style="font-size:13px;color:#64748b;margin-bottom:18px;">
    <a href="/" style="color:#1a73e8;text-decoration:none;">Home</a> &gt;
    <a href="/insights" style="color:#1a73e8;text-decoration:none;">Career Insights</a> &gt;
    <span>${escapeHtml(article.tag)}</span>
  </nav>

  <article>
    <header style="border-bottom:1px solid #e2e8f0;padding-bottom:22px;margin-bottom:26px;">
      <p style="margin:0 0 10px 0;font-size:12px;font-weight:700;color:#047857;text-transform:uppercase;letter-spacing:0.4px;">
        ${escapeHtml(article.tag)} &middot; ${escapeHtml(article.readTime)} &middot; Updated ${escapeHtml(article.lastUpdatedDate || article.publishedDate)}
      </p>
      <h1 style="font-size:32px;font-weight:800;color:#0f172a;margin:0 0 14px 0;line-height:1.2;">${escapeHtml(article.title)}</h1>
      <p style="font-size:17px;color:#475569;margin:0 0 16px 0;line-height:1.6;">${escapeHtml(article.subtitle)}</p>
      <p style="font-size:13px;color:#475569;margin:0;">
        By <a href="${escapeHtml(article.author.linkedinUrl)}" rel="noopener noreferrer" style="color:#1a73e8;text-decoration:none;font-weight:700;">${escapeHtml(article.author.name)}</a>
        (${escapeHtml(article.author.role)})${reviewerHtml}
      </p>
    </header>

    ${article.heroImage ? renderFigure(article.heroImage, true) : ''}
    <p style="font-size:16px;color:#1e293b;line-height:1.75;margin:0 0 24px 0;">${escapeHtml(article.summary)}</p>

    ${highlightsHtml}
    ${renderArticleSections(article.sections)}
    ${relatedHtml}
  </article>
</main>
${renderSiteFooter()}`;
}

export const onRequest: any = async (context: any) => {
  const { request, params, env } = context;
  const rawSlug = decodeURIComponent(String(params?.id || '')).trim().replace(/\/+$/, '');
  const articles = await loadArticles(request.url, env);
  const article = articles.find((a) => a.id.toLowerCase() === rawSlug.toLowerCase());

  if (!article) {
    const notFoundUrl = `${SITE_ORIGIN}/insights/${encodeURIComponent(rawSlug || 'not-found')}`;
    const notFoundBody = `${renderSiteHeaderNav('/insights')}
<main style="max-width:720px;margin:48px auto;padding:32px 24px;background:#ffffff;border:1px solid #dadce0;border-radius:16px;">
  <h1 style="font-size:26px;font-weight:800;color:#0f172a;margin:0 0 12px 0;">Career Guide Not Found</h1>
  <p style="font-size:15px;color:#475569;line-height:1.65;margin:0 0 24px 0;">
    We could not locate that engineering career guide. Browse all ${articles.length || 57} peer-reviewed early-career software engineering guides or search live 0–2 YoE jobs below.
  </p>
  <p style="margin:0;">
    <a href="/insights" style="display:inline-block;background:#1a73e8;color:#ffffff;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:700;font-size:14px;margin-right:12px;">All Career Guides &rarr;</a>
    <a href="/jobs" style="display:inline-block;background:#ffffff;color:#0f172a;border:1px solid #cbd5e1;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:700;font-size:14px;">Browse 0–2 YoE Jobs</a>
  </p>
</main>
${renderSiteFooter()}`;

    return renderSsrPage({
      request,
      env,
      title: 'Career Guide Not Found | FreshCommits',
      description: 'Explore peer-reviewed entry-level software engineering career guides and verified 0–2 YoE tech jobs on FreshCommits.',
      canonicalUrl: notFoundUrl,
      robots: 'noindex, nofollow',
      schemaId: 'article-not-found-schema',
      schemaGraph: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Career Guide Not Found',
        url: notFoundUrl,
      },
      ssrBodyHtml: notFoundBody,
      status: 404,
      cacheControl: 'public, max-age=300',
    });
  }

  const canonicalUrl = `${SITE_ORIGIN}/insights/${encodeURIComponent(article.id)}`;
  const titleText = `${article.title} | FreshCommits`;
  const metaDesc = truncateText(article.subtitle || article.summary, 160);
  const datePublished = formatIsoDate(article.publishedDate, '2026-10-15T08:00:00Z');
  const dateModified = formatIsoDate(article.lastUpdatedDate || article.publishedDate, datePublished);

  const heroImageUrl = article.heroImage ? `${SITE_ORIGIN}${article.heroImage.src}` : `${SITE_ORIGIN}/og-image.svg`;
  const schemaImage = article.heroImage
    ? {
        '@type': 'ImageObject',
        url: heroImageUrl,
        width: article.heroImage.width || 1376,
        height: article.heroImage.height || 768,
        caption: article.heroImage.caption || article.heroImage.alt,
      }
    : heroImageUrl;

  const techArticleNode: Record<string, unknown> = {
    '@type': 'TechArticle',
    '@id': `${canonicalUrl}#article`,
    headline: article.title,
    alternativeHeadline: article.subtitle,
    description: metaDesc,
    articleSection: article.tag,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
    image: schemaImage,
    datePublished,
    dateModified,
    inLanguage: 'en-US',
    author: {
      '@type': 'Person',
      name: article.author.name,
      jobTitle: article.author.role,
      url: article.author.linkedinUrl,
      sameAs: [article.author.linkedinUrl],
      description: article.author.bio,
      knowsAbout: article.author.expertise || [],
      worksFor: {
        '@type': 'Organization',
        name: 'FreshCommits',
        url: SITE_ORIGIN,
      },
    },
    publisher: {
      '@type': 'Organization',
      name: 'FreshCommits',
      url: SITE_ORIGIN,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_ORIGIN}/favicon-192x192.png`,
      },
    },
  };

  if (article.reviewer) {
    techArticleNode.reviewedBy = {
      '@type': 'Person',
      name: article.reviewer.name,
      jobTitle: article.reviewer.role,
      url: article.reviewer.linkedinUrl,
      sameAs: [article.reviewer.linkedinUrl],
      worksFor: {
        '@type': 'Organization',
        name: 'FreshCommits',
        url: SITE_ORIGIN,
      },
    };
  }

  const breadcrumbNode = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${SITE_ORIGIN}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Career Insights',
        item: `${SITE_ORIGIN}/insights`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: article.title,
        item: canonicalUrl,
      },
    ],
  };

  const graphNodes: Record<string, unknown>[] = [techArticleNode, breadcrumbNode];

  if (Array.isArray(article.faqs) && article.faqs.length > 0) {
    graphNodes.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      mainEntity: article.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.a,
        },
      })),
    });
  }

  const relatedArticles = articles
    .filter((a) => a.id !== article.id)
    .sort((a, b) => (a.tag === article.tag ? -1 : 1) - (b.tag === article.tag ? -1 : 1))
    .slice(0, 6);

  return renderSsrPage({
    request,
    env,
    title: titleText,
    description: metaDesc,
    canonicalUrl,
    ogType: 'article',
    ogImage: article.heroImage ? heroImageUrl : undefined,
    ogImageWidth: article.heroImage?.width || 1376,
    ogImageHeight: article.heroImage?.height || 768,
    ogImageAlt: article.heroImage?.alt || article.title,
    ogImageType: 'image/jpeg',
    schemaId: 'google-article-eeat-schema',
    schemaGraph: {
      '@context': 'https://schema.org',
      '@graph': graphNodes,
    },
    ssrBodyHtml: buildArticleSsrBody(article, relatedArticles),
    status: 200,
    cacheControl: 'public, max-age=1800',
  });
};
