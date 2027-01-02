import React, { useState, useEffect, useMemo } from 'react';
import {
  Copy,
  Check,
  Download,
  BarChart3,
  ArrowRight,
  Info,
  Building2,
} from 'lucide-react';
import { resolveCompanyLogo } from '../utils/logoHelper';

interface WorkModeBucket {
  count: number;
  pct: number;
}

interface PulseTechItem {
  key: string;
  label: string;
  group: string;
  groupLabel: string;
  count: number;
  sharePct: number;
}

interface PulseCountItem {
  key?: string;
  label: string;
  count: number;
  sharePct: number;
}

interface PulseCompBand {
  label: string;
  sampleSize: number;
  min: number;
  medianMidpoint: number;
  max: number;
  floorMin: number;
  ceilingMax: number;
  currency: string;
  unit: string;
}

interface PulseEmployer {
  company: string;
  logo: string;
  website: string;
  atsProvider: string;
  activeCount: number;
  disclosedPayCount: number;
  remoteCount: number;
}

interface PulseData {
  isoWeek: string;
  weekLabel: string;
  generatedAt: string;
  syncDate: string;
  dateRange: {
    earliestPosted: string;
    latestPosted: string;
  };
  hasPriorWeek: boolean;
  historyWeeksRecorded: number;
  deltas: {
    comparedToWeek: string;
    activeJobs: number;
    uniqueEmployers: number;
    disclosedPaySharePct: number;
    medianBaseMidpoint: number | null;
    remotePct: number;
  } | null;
  kpis: {
    activeJobs: number;
    uniqueEmployers: number;
    disclosedPayCount: number;
    disclosedPaySharePct: number;
    overallMedianBaseMidpoint: number | null;
    overallMedianSampleSize: number;
    workMode: {
      remote: WorkModeBucket;
      hybrid: WorkModeBucket;
      onsite: WorkModeBucket;
    };
  };
  techStackGroups: { key: string; label: string }[];
  techStack: PulseTechItem[];
  credentials: PulseCountItem[];
  domainTopics: PulseCountItem[];
  roleFamilies: PulseCountItem[];
  compensation: {
    currency: string;
    unit: string;
    totalDisclosedSampleSize: number;
    bySeniority: PulseCompBand[];
    byRoleFamily: PulseCompBand[];
  };
  topLocations: { location: string; count: number; sharePct: number }[];
  topEmployers: PulseEmployer[];
  methodology: {
    sourceUrl: string;
    sampleScope: string;
    hygieneFilters: string[];
    limitations: string[];
    selfMentionExclusions: number;
    compensationHygieneDropped: number;
  };
}

interface HiringPulseViewProps {
  onNavigateJobs?: (searchQuery?: string) => void;
}

const fmtCurrency = (val: number | null | undefined) => {
  if (val === null || val === undefined || !Number.isFinite(val)) return 'N/A';
  return `$${Math.round(val).toLocaleString('en-US')}`;
};

const fmtCompactK = (val: number) => `$${Math.round(val / 1000)}k`;

const fmtDelta = (val: number | null | undefined, suffix = '', isCurrency = false) => {
  if (val === null || val === undefined || val === 0) return 'No change vs. prior week';
  const sign = val > 0 ? '+' : '−';
  const abs = Math.abs(val);
  const formatted = isCurrency ? `$${Math.round(abs).toLocaleString('en-US')}` : `${abs}${suffix}`;
  return `${sign}${formatted} vs. prior week`;
};

const csvEscape = (value: unknown) => {
  const s = String(value ?? '');
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
};

export const HiringPulseView: React.FC<HiringPulseViewProps> = ({ onNavigateJobs }) => {
  const [pulse, setPulse] = useState<PulseData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTechGroup, setActiveTechGroup] = useState<string>('all');
  const [compMode, setCompMode] = useState<'role' | 'seniority'>('role');
  const [copiedCitation, setCopiedCitation] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch('/data/pulse.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: PulseData) => {
        if (!cancelled) {
          setPulse(data);
          setError(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Unable to load the latest weekly hiring pulse snapshot.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Client-side SEO tags + Dataset & BreadcrumbList JSON-LD (no FAQPage)
  useEffect(() => {
    const canonical = 'https://www.freshcommits.com/pulse';
    const title = pulse
      ? `FreshCommits Weekly SWE & Hiring Pulse (${pulse.isoWeek})`
      : 'FreshCommits Weekly SWE & Hiring Pulse';
    const desc = pulse
      ? `Live ${pulse.weekLabel} US 0–2 YoE software engineering hiring data across ${pulse.kpis.activeJobs} active direct-ATS postings and ${pulse.kpis.uniqueEmployers} employers (${pulse.kpis.disclosedPaySharePct}% pay disclosed, median base midpoint ${fmtCurrency(pulse.kpis.overallMedianBaseMidpoint)}).`
      : 'Live weekly US 0–2 YoE software engineering hiring intelligence built strictly from verified active direct-ATS job postings.';

    document.title = title;

    const setMeta = (selector: string, attr: 'name' | 'property', key: string, value: string) => {
      let el = document.querySelector(selector) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.content = value;
    };

    setMeta('meta[name="description"]', 'name', 'description', desc);
    setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', desc);
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonical);

    let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = canonical;

    const scriptId = 'pulse-structured-data';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }

    scriptEl.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Dataset',
          name: title,
          description: desc,
          url: canonical,
          temporalCoverage: pulse
            ? `${pulse.dateRange.earliestPosted}/${pulse.dateRange.latestPosted}`
            : undefined,
          dateModified: pulse?.generatedAt,
          license: 'https://creativecommons.org/licenses/by/4.0/',
          creator: {
            '@type': 'Organization',
            name: 'FreshCommits',
            url: 'https://www.freshcommits.com',
          },
          distribution: {
            '@type': 'DataDownload',
            encodingFormat: 'application/json',
            contentUrl: 'https://www.freshcommits.com/data/pulse.json',
          },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.freshcommits.com/' },
            { '@type': 'ListItem', position: 2, name: 'Hiring Pulse', item: canonical },
          ],
        },
      ],
    });

    return () => {
      const existing = document.getElementById(scriptId);
      if (existing) existing.remove();
    };
  }, [pulse]);

  const filteredTech = useMemo(() => {
    if (!pulse) return [];
    const list =
      activeTechGroup === 'all'
        ? pulse.techStack
        : pulse.techStack.filter((item) => item.group === activeTechGroup);
    return list.slice(0, 14);
  }, [pulse, activeTechGroup]);

  const maxTechCount = useMemo(
    () => Math.max(1, ...filteredTech.map((t) => t.count)),
    [filteredTech]
  );

  const compRows = useMemo(() => {
    if (!pulse) return [];
    return compMode === 'role' ? pulse.compensation.byRoleFamily : pulse.compensation.bySeniority;
  }, [pulse, compMode]);

  const compAxis = useMemo(() => {
    if (compRows.length === 0) return { min: 0, max: 250000, ticks: [0, 100000, 200000] };
    const rawMin = Math.min(...compRows.map((r) => r.min));
    const rawMax = Math.max(...compRows.map((r) => r.max));
    const axisMin = Math.max(0, Math.floor((rawMin - 15000) / 25000) * 25000);
    const axisMax = Math.ceil((rawMax + 15000) / 25000) * 25000;
    const step = (axisMax - axisMin) / 4;
    const ticks = [0, 1, 2, 3, 4].map((i) => Math.round((axisMin + step * i) / 5000) * 5000);
    return { min: axisMin, max: axisMax, ticks };
  }, [compRows]);

  const handleCopyCitation = async () => {
    if (!pulse) return;
    const citation = `FreshCommits Weekly SWE & Hiring Pulse (${pulse.weekLabel}, synced ${pulse.syncDate}): ${pulse.kpis.activeJobs} active US 0–2 YoE engineering roles across ${pulse.kpis.uniqueEmployers} direct-ATS employers, ${pulse.kpis.disclosedPaySharePct}% pay disclosed (n=${pulse.kpis.disclosedPayCount}, median posted annual base midpoint ${fmtCurrency(pulse.kpis.overallMedianBaseMidpoint)}). Source: https://www.freshcommits.com/pulse`;
    try {
      await navigator.clipboard.writeText(citation);
      setCopiedCitation(true);
      setTimeout(() => setCopiedCitation(false), 2400);
    } catch {
      setCopiedCitation(false);
    }
  };

  const handleDownloadCsv = () => {
    if (!pulse) return;
    const lines: string[][] = [
      ['Section', 'Category / Group', 'Metric / Label', 'Count / Min', 'Share % / Median', 'Max / Extra'],
      ['KPI', 'Overview', 'Active Roles', String(pulse.kpis.activeJobs), '100', pulse.isoWeek],
      ['KPI', 'Overview', 'Unique Employers', String(pulse.kpis.uniqueEmployers), '', pulse.syncDate],
      ['KPI', 'Overview', 'Disclosed USD Annual Base Pay', String(pulse.kpis.disclosedPayCount), String(pulse.kpis.disclosedPaySharePct), ''],
      ['KPI', 'Overview', 'Median Posted Annual Base Midpoint', String(pulse.kpis.overallMedianBaseMidpoint ?? ''), `n=${pulse.kpis.overallMedianSampleSize}`, 'USD/YEAR'],
      ['Work Mode', 'Split', 'Remote', String(pulse.kpis.workMode.remote.count), String(pulse.kpis.workMode.remote.pct), ''],
      ['Work Mode', 'Split', 'Hybrid', String(pulse.kpis.workMode.hybrid.count), String(pulse.kpis.workMode.hybrid.pct), ''],
      ['Work Mode', 'Split', 'On-site', String(pulse.kpis.workMode.onsite.count), String(pulse.kpis.workMode.onsite.pct), ''],
      ...pulse.techStack.map((t) => ['Tech Stack', t.groupLabel, t.label, String(t.count), String(t.sharePct), '']),
      ...pulse.roleFamilies.map((r) => ['Role Family', 'Function', r.label, String(r.count), String(r.sharePct), '']),
      ...pulse.credentials.map((c) => ['Credentials', 'Mentioned', c.label, String(c.count), String(c.sharePct), '']),
      ...pulse.domainTopics.map((d) => ['Domain Topics', 'Description', d.label, String(d.count), String(d.sharePct), '']),
      ...pulse.compensation.bySeniority.map((b) => ['Compensation (Seniority)', 'USD/YEAR', b.label, String(b.min), String(b.medianMidpoint), `${b.max} (n=${b.sampleSize})`]),
      ...pulse.compensation.byRoleFamily.map((b) => ['Compensation (Role Family)', 'USD/YEAR', b.label, String(b.min), String(b.medianMidpoint), `${b.max} (n=${b.sampleSize})`]),
      ...pulse.topLocations.map((l) => ['Top Locations', 'Hub', l.location, String(l.count), String(l.sharePct), '']),
      ...pulse.topEmployers.map((e) => ['Top Employers', e.atsProvider, e.company, String(e.activeCount), `${e.disclosedPayCount} disclosed`, `${e.remoteCount} remote`]),
    ];

    const csv = lines.map((row) => row.map(csvEscape).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `freshcommits-hiring-pulse-${pulse.isoWeek}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl border border-[#dadce0] p-10 text-center text-sm text-[#5f6368]">
          Loading weekly hiring pulse data…
        </div>
      </div>
    );
  }

  if (error || !pulse) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl border border-[#dadce0] p-10 text-center space-y-3">
          <p className="text-sm font-medium text-[#202124]">{error || 'Pulse snapshot unavailable.'}</p>
          <p className="text-xs text-[#5f6368]">Run the job sync pipeline to regenerate public/data/pulse.json.</p>
        </div>
      </div>
    );
  }

  const maxLocCount = Math.max(1, ...pulse.topLocations.map((l) => l.count));
  const maxRoleCount = Math.max(1, ...pulse.roleFamilies.map((r) => r.count));
  const maxCredCount = Math.max(1, ...pulse.credentials.map((c) => c.count));
  const maxTopicCount = Math.max(1, ...pulse.domainTopics.map((d) => d.count));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Page Header */}
      <header className="bg-white rounded-2xl border border-[#dadce0] p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
          <div className="space-y-2.5 max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-medium text-[#5f6368] flex-wrap">
              <BarChart3 className="w-4 h-4 text-[#1a73e8]" />
              <span>{pulse.weekLabel} ({pulse.isoWeek})</span>
              <span aria-hidden="true">&middot;</span>
              <span>Synced {pulse.syncDate}</span>
              <span aria-hidden="true">&middot;</span>
              <span>Postings {pulse.dateRange.earliestPosted} to {pulse.dateRange.latestPosted}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-[#202124] tracking-tight leading-tight">
              FreshCommits Weekly SWE &amp; Hiring Pulse
            </h1>

            <p className="text-sm sm:text-[15px] text-[#5f6368] leading-relaxed">
              Live market snapshot computed directly from {pulse.kpis.activeJobs} active US entry-level,
              new grad, and internship software engineering postings across {pulse.kpis.uniqueEmployers}{' '}
              direct-ATS employers. Zero modeled estimates or backfilled history.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-shrink-0 flex-wrap">
            <button
              type="button"
              id="btn-copy-citation"
              onClick={handleCopyCitation}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#dadce0] bg-white hover:bg-[#f8f9fa] text-[#202124] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              {copiedCitation ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#137333]" />
                  <span>Citation Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#5f6368]" />
                  <span>Copy Citation</span>
                </>
              )}
            </button>

            <button
              type="button"
              id="btn-download-pulse-csv"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1a73e8] hover:bg-[#1557b0] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download CSV</span>
            </button>
          </div>
        </div>

        {/* Baseline vs. Real Week-over-Week Notice */}
        <div className="mt-5 pt-4 border-t border-[#e8eaed] flex items-start gap-2 text-xs text-[#5f6368]">
          <Info className="w-4 h-4 text-[#1a73e8] shrink-0 mt-0.5" />
          {pulse.hasPriorWeek && pulse.deltas ? (
            <span>
              Comparing against prior recorded snapshot ({pulse.deltas.comparedToWeek}) across{' '}
              {pulse.historyWeeksRecorded} stored weekly snapshots.
            </span>
          ) : (
            <span>
              <strong className="text-[#202124] font-semibold">Baseline week recorded ({pulse.isoWeek}).</strong>{' '}
              No prior weekly snapshot exists yet—week-over-week deltas will appear automatically starting
              with the next recorded week.
            </span>
          )}
        </div>
      </header>

      {/* 4-Card Hairline KPI Strip */}
      <section aria-label="Headline Hiring Metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#dadce0] p-5 space-y-1.5">
          <div className="text-xs font-medium text-[#5f6368]">Active 0–2 YoE Roles</div>
          <div className="text-3xl font-bold text-[#202124] tabular-nums">{pulse.kpis.activeJobs}</div>
          <div className="text-xs text-[#5f6368]">
            {pulse.hasPriorWeek && pulse.deltas
              ? fmtDelta(pulse.deltas.activeJobs, ' roles')
              : 'Baseline snapshot'}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#dadce0] p-5 space-y-1.5">
          <div className="text-xs font-medium text-[#5f6368]">Unique Hiring Employers</div>
          <div className="text-3xl font-bold text-[#202124] tabular-nums">{pulse.kpis.uniqueEmployers}</div>
          <div className="text-xs text-[#5f6368]">
            {pulse.hasPriorWeek && pulse.deltas
              ? fmtDelta(pulse.deltas.uniqueEmployers, ' employers')
              : 'Direct ATS boards'}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#dadce0] p-5 space-y-1.5">
          <div className="text-xs font-medium text-[#5f6368]">Disclosed Pay Share</div>
          <div className="text-3xl font-bold text-[#137333] tabular-nums">
            {pulse.kpis.disclosedPaySharePct}%
          </div>
          <div className="text-xs text-[#5f6368] tabular-nums">
            n={pulse.kpis.disclosedPayCount} explicit USD/yr postings
            {pulse.hasPriorWeek && pulse.deltas
              ? ` · ${fmtDelta(pulse.deltas.disclosedPaySharePct, ' pp')}`
              : ''}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#dadce0] p-5 space-y-1.5">
          <div className="text-xs font-medium text-[#5f6368]">Median Posted Base Midpoint</div>
          <div className="text-3xl font-bold text-[#202124] tabular-nums">
            {fmtCurrency(pulse.kpis.overallMedianBaseMidpoint)}
          </div>
          <div className="text-xs text-[#5f6368] tabular-nums">
            n={pulse.kpis.overallMedianSampleSize} annual base bands
            {pulse.hasPriorWeek && pulse.deltas
              ? ` · ${fmtDelta(pulse.deltas.medianBaseMidpoint, '', true)}`
              : ''}
          </div>
        </div>
      </section>

      {/* Tech Stack Demand with Segmented Tabs */}
      <section className="bg-white rounded-2xl border border-[#dadce0] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#202124]">Tech Stack &amp; Tool Demand</h2>
            <p className="text-xs sm:text-sm text-[#5f6368] mt-0.5">
              Share of active postings mentioning each tool (self-mentions matching the employer’s own name excluded).
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter tech stack category"
            className="inline-flex bg-[#f1f3f4] p-1 rounded-xl border border-[#e8eaed] overflow-x-auto max-w-full"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTechGroup === 'all'}
              onClick={() => setActiveTechGroup('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeTechGroup === 'all'
                  ? 'bg-white text-[#1a73e8] shadow-2xs'
                  : 'text-[#5f6368] hover:text-[#202124]'
              }`}
            >
              All
            </button>
            {pulse.techStackGroups.map((g) => (
              <button
                key={g.key}
                type="button"
                role="tab"
                aria-selected={activeTechGroup === g.key}
                onClick={() => setActiveTechGroup(g.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  activeTechGroup === g.key
                    ? 'bg-white text-[#1a73e8] shadow-2xs'
                    : 'text-[#5f6368] hover:text-[#202124]'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filteredTech.map((item) => {
            const widthPct = Math.max(2, (item.count / maxTechCount) * 100);
            const barColor =
              item.group === 'languages'
                ? 'bg-[#1a73e8]'
                : item.group === 'frameworks_data'
                ? 'bg-[#137333]'
                : 'bg-[#475569]';
            return (
              <div key={item.key} className="grid grid-cols-12 items-center gap-3">
                <div className="col-span-4 sm:col-span-3 text-xs sm:text-sm font-medium text-[#202124] truncate">
                  {item.label}
                </div>
                <div className="col-span-5 sm:col-span-7">
                  <div className="h-2.5 bg-[#f1f3f4] rounded-full overflow-hidden">
                    <div
                      className={`h-full ${barColor} rounded-full transition-all duration-300`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
                <div className="col-span-3 sm:col-span-2 text-right text-xs font-medium text-[#5f6368] tabular-nums whitespace-nowrap">
                  <span className="text-[#202124] font-semibold">{item.count}</span> ({item.sharePct}%)
                </div>
              </div>
            );
          })}
        </div>

        {activeTechGroup === 'all' && (
          <div className="pt-3 border-t border-[#f1f3f4] flex items-center gap-5 flex-wrap text-xs text-[#5f6368]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#1a73e8]" /> Languages
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#137333]" /> Frameworks &amp; Data
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#475569]" /> Cloud &amp; DevOps
            </span>
          </div>
        )}
      </section>

      {/* Work Mode Split + Top Hiring Locations */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-[#dadce0] p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[#202124]">Work Mode Split</h2>
            <p className="text-xs text-[#5f6368] mt-0.5">
              Explicit work-arrangement labels across {pulse.kpis.activeJobs} active postings.
            </p>
          </div>

          {/* Stacked Bar */}
          <div className="h-7 w-full rounded-xl overflow-hidden flex border border-[#e8eaed]" role="img" aria-label={`Work mode breakdown: Remote ${pulse.kpis.workMode.remote.pct}%, Hybrid ${pulse.kpis.workMode.hybrid.pct}%, On-site ${pulse.kpis.workMode.onsite.pct}%`}>
            <div
              className="bg-[#137333] h-full transition-all"
              style={{ width: `${pulse.kpis.workMode.remote.pct}%` }}
              title={`Remote: ${pulse.kpis.workMode.remote.count} (${pulse.kpis.workMode.remote.pct}%)`}
            />
            <div
              className="bg-[#1a73e8] h-full transition-all"
              style={{ width: `${pulse.kpis.workMode.hybrid.pct}%` }}
              title={`Hybrid: ${pulse.kpis.workMode.hybrid.count} (${pulse.kpis.workMode.hybrid.pct}%)`}
            />
            <div
              className="bg-[#334155] h-full transition-all"
              style={{ width: `${pulse.kpis.workMode.onsite.pct}%` }}
              title={`On-site: ${pulse.kpis.workMode.onsite.count} (${pulse.kpis.workMode.onsite.pct}%)`}
            />
          </div>

          <dl className="divide-y divide-[#f1f3f4] text-sm">
            <div className="py-3 flex items-center justify-between">
              <dt className="flex items-center gap-2 text-[#202124] font-medium">
                <span className="w-3 h-3 rounded-sm bg-[#137333]" /> Remote
              </dt>
              <dd className="tabular-nums text-[#5f6368]">
                <strong className="text-[#202124]">{pulse.kpis.workMode.remote.count}</strong> roles ({pulse.kpis.workMode.remote.pct}%)
              </dd>
            </div>
            <div className="py-3 flex items-center justify-between">
              <dt className="flex items-center gap-2 text-[#202124] font-medium">
                <span className="w-3 h-3 rounded-sm bg-[#1a73e8]" /> Hybrid
              </dt>
              <dd className="tabular-nums text-[#5f6368]">
                <strong className="text-[#202124]">{pulse.kpis.workMode.hybrid.count}</strong> roles ({pulse.kpis.workMode.hybrid.pct}%)
              </dd>
            </div>
            <div className="py-3 flex items-center justify-between">
              <dt className="flex items-center gap-2 text-[#202124] font-medium">
                <span className="w-3 h-3 rounded-sm bg-[#334155]" /> On-site
              </dt>
              <dd className="tabular-nums text-[#5f6368]">
                <strong className="text-[#202124]">{pulse.kpis.workMode.onsite.count}</strong> roles ({pulse.kpis.workMode.onsite.pct}%)
              </dd>
            </div>
          </dl>
        </div>

        <div className="bg-white rounded-2xl border border-[#dadce0] p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[#202124]">Top Hiring Locations</h2>
            <p className="text-xs text-[#5f6368] mt-0.5">
              Normalized US metro hubs (multi-city listings count in each listed hub).
            </p>
          </div>

          <div className="space-y-3">
            {pulse.topLocations.map((loc) => (
              <div key={loc.location} className="space-y-1">
                <div className="flex items-center justify-between text-xs sm:text-[13px]">
                  <span className="font-medium text-[#202124] truncate pr-3">{loc.location}</span>
                  <span className="text-[#5f6368] tabular-nums whitespace-nowrap">
                    <strong className="text-[#202124]">{loc.count}</strong> ({loc.sharePct}%)
                  </span>
                </div>
                <div className="h-2 bg-[#f1f3f4] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1a73e8]/85 rounded-full"
                    style={{ width: `${Math.max(3, (loc.count / maxLocCount) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Disclosed Compensation Range Chart */}
      <section className="bg-white rounded-2xl border border-[#dadce0] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#202124]">Disclosed Compensation Bands (USD / Year)</h2>
            <p className="text-xs sm:text-sm text-[#5f6368] mt-0.5">
              Plots median posted minimum to median posted maximum with median midpoint marker. Base salary only;
              groups with fewer than 2 postings (n &lt; 2) are omitted.
            </p>
          </div>

          <div className="inline-flex bg-[#f1f3f4] p-1 rounded-xl border border-[#e8eaed] self-start">
            <button
              type="button"
              onClick={() => setCompMode('role')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                compMode === 'role'
                  ? 'bg-white text-[#1a73e8] shadow-2xs'
                  : 'text-[#5f6368] hover:text-[#202124]'
              }`}
            >
              By Role Family
            </button>
            <button
              type="button"
              onClick={() => setCompMode('seniority')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                compMode === 'seniority'
                  ? 'bg-white text-[#1a73e8] shadow-2xs'
                  : 'text-[#5f6368] hover:text-[#202124]'
              }`}
            >
              By Seniority
            </button>
          </div>
        </div>

        {compRows.length === 0 ? (
          <p className="text-sm text-[#5f6368] py-4">No groups meet the minimum sample size (n ≥ 2).</p>
        ) : (
          <div className="space-y-4">
            {/* Axis ticks (aligned to chart track column on desktop) */}
            <div className="hidden md:grid grid-cols-12 gap-4 items-end">
              <div className="col-span-3" />
              <div className="col-span-6 relative h-5">
                {compAxis.ticks.map((tick, idx) => {
                  const pct = ((tick - compAxis.min) / Math.max(1, compAxis.max - compAxis.min)) * 100;
                  return (
                    <span
                      key={idx}
                      style={{ left: `${pct}%` }}
                      className="absolute -translate-x-1/2 text-[11px] text-[#5f6368] tabular-nums"
                    >
                      {fmtCompactK(tick)}
                    </span>
                  );
                })}
              </div>
              <div className="col-span-3 text-right text-[11px] font-medium text-[#5f6368]">
                Median Band (n=)
              </div>
            </div>

            <div className="divide-y divide-[#f1f3f4]">
              {compRows.map((row) => {
                const span = Math.max(1, compAxis.max - compAxis.min);
                const leftPct = Math.max(0, Math.min(100, ((row.min - compAxis.min) / span) * 100));
                const rightPct = Math.max(leftPct + 1, Math.min(100, ((row.max - compAxis.min) / span) * 100));
                const midPct = Math.max(0, Math.min(100, ((row.medianMidpoint - compAxis.min) / span) * 100));

                return (
                  <div key={row.label} className="py-3.5 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 items-center">
                    <div className="md:col-span-3">
                      <div className="text-sm font-semibold text-[#202124]">{row.label}</div>
                      <div className="text-xs text-[#5f6368] tabular-nums">n={row.sampleSize} disclosed roles</div>
                    </div>

                    <div className="md:col-span-6 relative h-7 flex items-center">
                      <div className="absolute inset-x-0 h-1 bg-[#f1f3f4] rounded-full" />
                      {/* Tick guides */}
                      {compAxis.ticks.map((tick, idx) => {
                        const tPct = ((tick - compAxis.min) / span) * 100;
                        return (
                          <div
                            key={idx}
                            style={{ left: `${tPct}%` }}
                            className="absolute top-1 bottom-1 w-px bg-[#e8eaed]"
                          />
                        );
                      })}
                      {/* Spread Bar */}
                      <div
                        style={{ left: `${leftPct}%`, width: `${Math.max(1.5, rightPct - leftPct)}%` }}
                        className="absolute h-3 bg-[#e8f0fe] border border-[#1a73e8]/60 rounded-full"
                        title={`Median min ${fmtCurrency(row.min)} – Median max ${fmtCurrency(row.max)}`}
                      />
                      {/* Median Midpoint Dot */}
                      <div
                        style={{ left: `${midPct}%` }}
                        className="absolute -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#137333] border-2 border-white shadow-xs"
                        title={`Median midpoint: ${fmtCurrency(row.medianMidpoint)}`}
                      />
                    </div>

                    <div className="md:col-span-3 md:text-right tabular-nums text-xs">
                      <div className="font-semibold text-[#202124]">
                        {fmtCompactK(row.min)} – {fmtCompactK(row.max)}
                      </div>
                      <div className="text-[#137333] font-medium">
                        Mid: {fmtCurrency(row.medianMidpoint)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 flex items-center justify-between flex-wrap gap-3 text-xs text-[#5f6368]">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-4 h-2.5 rounded-full bg-[#e8f0fe] border border-[#1a73e8]/60" />
                  Median min–max spread
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#137333]" />
                  Median midpoint
                </span>
              </div>
              {compMode === 'seniority' && compRows.length === 1 && (
                <span>
                  Hourly internships and small New Grad annual cohorts (n &lt; 2) are excluded from annual base bands.
                </span>
              )}
            </div>
          </div>
        )}
      </section>

      {/* 3-Column Grid: Role Family Demand, Credentials, Domain Topics */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Role Family */}
        <div className="bg-white rounded-2xl border border-[#dadce0] p-6 space-y-4">
          <div>
            <h2 className="text-base font-bold text-[#202124]">Role Family Demand</h2>
            <p className="text-xs text-[#5f6368] mt-0.5">Title-refined specialization counts.</p>
          </div>
          <div className="space-y-3">
            {pulse.roleFamilies.map((rf) => (
              <div key={rf.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-medium text-[#202124] truncate">{rf.label}</span>
                  <span className="text-[#5f6368] tabular-nums whitespace-nowrap">
                    {rf.count} ({rf.sharePct}%)
                  </span>
                </div>
                <div className="h-1.5 bg-[#f1f3f4] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1a73e8] rounded-full"
                    style={{ width: `${Math.max(3, (rf.count / maxRoleCount) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Credentials Mentioned */}
        <div className="bg-white rounded-2xl border border-[#dadce0] p-6 space-y-4">
          <div>
            <h2 className="text-base font-bold text-[#202124]">Credentials Mentioned</h2>
            <p className="text-xs text-[#5f6368] mt-0.5">Degrees, clearances &amp; certifications in descriptions.</p>
          </div>
          <div className="space-y-3">
            {pulse.credentials.map((cred) => (
              <div key={cred.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-medium text-[#202124] truncate">{cred.label}</span>
                  <span className="text-[#5f6368] tabular-nums whitespace-nowrap">
                    {cred.count} ({cred.sharePct}%)
                  </span>
                </div>
                <div className="h-1.5 bg-[#f1f3f4] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#137333] rounded-full"
                    style={{ width: `${Math.max(3, (cred.count / maxCredCount) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Domain Topics */}
        <div className="bg-white rounded-2xl border border-[#dadce0] p-6 space-y-4">
          <div>
            <h2 className="text-base font-bold text-[#202124]">Domain Topics</h2>
            <p className="text-xs text-[#5f6368] mt-0.5">Technical themes (EEO &amp; scam footers stripped).</p>
          </div>
          <div className="space-y-3">
            {pulse.domainTopics.map((topic) => (
              <div key={topic.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-medium text-[#202124] truncate">{topic.label}</span>
                  <span className="text-[#5f6368] tabular-nums whitespace-nowrap">
                    {topic.count} ({topic.sharePct}%)
                  </span>
                </div>
                <div className="h-1.5 bg-[#f1f3f4] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#475569] rounded-full"
                    style={{ width: `${Math.max(3, (topic.count / maxTopicCount) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Top Active Employers Table */}
      <section className="bg-white rounded-2xl border border-[#dadce0] overflow-hidden">
        <div className="p-6 border-b border-[#e8eaed] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#202124] flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#1a73e8]" />
              <span>Top Active Employers</span>
            </h2>
            <p className="text-xs text-[#5f6368] mt-0.5">
              Employers with the highest number of verified active 0–2 YoE requisitions this week.
            </p>
          </div>

          <a
            href="/jobs"
            onClick={(e) => {
              if (onNavigateJobs) {
                e.preventDefault();
                onNavigateJobs('');
              }
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1a73e8] hover:text-[#1557b0] whitespace-nowrap"
          >
            <span>Browse all {pulse.kpis.activeJobs} jobs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#f8f9fa] border-b border-[#e8eaed] text-[11px] font-semibold uppercase tracking-wider text-[#5f6368]">
                <th scope="col" className="px-6 py-3">Employer</th>
                <th scope="col" className="px-4 py-3">ATS Board</th>
                <th scope="col" className="px-4 py-3 text-right">Active Roles</th>
                <th scope="col" className="px-4 py-3 text-right">Disclosed Pay</th>
                <th scope="col" className="px-4 py-3 text-right">Remote</th>
                <th scope="col" className="px-6 py-3 text-right">Directory</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f3f4] text-sm">
              {pulse.topEmployers.map((emp) => {
                const logoSrc = resolveCompanyLogo(emp.company, emp.logo, emp.website);
                return (
                  <tr key={emp.company} className="hover:bg-[#f8f9fa]/70 transition-colors">
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={logoSrc}
                          alt={`${emp.company} logo`}
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 rounded-lg object-contain border border-[#e8eaed] bg-white p-0.5 shrink-0"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                              emp.company
                            )}&background=0F172A&color=fff&size=64&bold=true`;
                          }}
                        />
                        <span className="font-semibold text-[#202124]">{emp.company}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#5f6368]">{emp.atsProvider || 'Direct'}</td>
                    <td className="px-4 py-3.5 text-right font-semibold text-[#202124] tabular-nums">
                      {emp.activeCount}
                    </td>
                    <td className="px-4 py-3.5 text-right text-[#137333] tabular-nums">
                      {emp.disclosedPayCount}
                    </td>
                    <td className="px-4 py-3.5 text-right text-[#5f6368] tabular-nums">
                      {emp.remoteCount}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <a
                        href={`/jobs`}
                        onClick={(e) => {
                          if (onNavigateJobs) {
                            e.preventDefault();
                            onNavigateJobs(emp.company);
                          }
                        }}
                        className="text-xs font-semibold text-[#1a73e8] hover:underline whitespace-nowrap"
                      >
                        View Roles
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Transparent Methodology & Limitations */}
      <section className="bg-white rounded-2xl border border-[#dadce0] p-6 sm:p-8 space-y-5">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-[#202124]">Methodology &amp; Limitations</h2>
          <p className="text-xs sm:text-sm text-[#5f6368] leading-relaxed">
            {pulse.methodology.sampleScope}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#202124]">
              Hygiene Filters Applied
            </h3>
            <ul className="space-y-1.5 text-xs sm:text-[13px] text-[#5f6368] leading-relaxed list-disc pl-5">
              {pulse.methodology.hygieneFilters.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
              <li>
                Current run stats: <strong className="text-[#202124]">{pulse.methodology.selfMentionExclusions}</strong>{' '}
                employer self-mentions excluded and{' '}
                <strong className="text-[#202124]">{pulse.methodology.compensationHygieneDropped}</strong>{' '}
                non-annual/incomplete pay entries omitted from USD base medians.
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#202124]">
              Known Limitations
            </h3>
            <ul className="space-y-1.5 text-xs sm:text-[13px] text-[#5f6368] leading-relaxed list-disc pl-5">
              {pulse.methodology.limitations.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};
