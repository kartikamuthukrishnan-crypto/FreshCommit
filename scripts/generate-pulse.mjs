import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const JOBS_JSON_PATH = path.join(rootDir, 'public', 'data', 'jobs.json');
const PULSE_JSON_PATH = path.join(rootDir, 'public', 'data', 'pulse.json');
const HISTORY_JSON_PATH = path.join(rootDir, 'data', 'pulse-history.json');

const MAX_HISTORY_WEEKS = 52;

// ---------------------------------------------------------------------------
// Date & ISO Week Helpers (UTC)
// ---------------------------------------------------------------------------

function getIsoWeekKey(date = new Date()) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function formatWeekLabel(isoWeek) {
  const m = String(isoWeek || '').match(/^(\d{4})-W(\d{2})$/);
  if (!m) return isoWeek;
  return `Week ${Number(m[2])}, ${m[1]}`;
}

function median(values) {
  if (!values || values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return Math.round(sorted[mid]);
  return Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

function round1(val) {
  return Math.round(val * 10) / 10;
}

function isJobActive(job, todayIso) {
  if (!job || typeof job !== 'object') return false;
  if (job.status && String(job.status).toUpperCase() !== 'ACTIVE') return false;
  if (job.healthStatus && String(job.healthStatus).toUpperCase() === 'DEAD_LINK') return false;
  if (job.validThrough && /^\d{4}-\d{2}-\d{2}/.test(String(job.validThrough))) {
    if (String(job.validThrough).slice(0, 10) < todayIso) return false;
  }
  return true;
}

// ---------------------------------------------------------------------------
// Text Hygiene (strip EEO / generic legal boilerplate before topic scanning)
// ---------------------------------------------------------------------------

function stripBoilerplate(text) {
  if (!text) return '';
  let out = String(text);
  const cutoff = out.search(
    /\b(?:equal (?:employment )?opportunity employer|we are an equal opportunity|eeo\s*\/?\s*aa|all qualified applicants will receive consideration|affirmative action employer|voluntary self[- ]identification|reasonable accommodation(?:s)? (?:for|to) (?:individuals|applicants) with disabilities|e-?verify notice|be aware of recruiting scams|recruiting fraud|scammers often attempt|never ask for payment)\b/i
  );
  if (cutoff > 300) {
    out = out.slice(0, cutoff);
  }
  return out;
}

function normalizeToken(str) {
  return String(str || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
}

// ---------------------------------------------------------------------------
// Domain-Tuned Dictionaries for US 0–2 YoE Software Engineering
// ---------------------------------------------------------------------------

const TECH_STACK_RULES = [
  // Languages
  { key: 'python', label: 'Python', group: 'languages', re: /\bpython\b/i },
  { key: 'typescript', label: 'TypeScript', group: 'languages', re: /\btypescript\b/i },
  { key: 'javascript', label: 'JavaScript', group: 'languages', re: /\b(?:javascript|ecmascript|es6)\b/i },
  { key: 'sql', label: 'SQL', group: 'languages', re: /\bsql\b/i },
  { key: 'go', label: 'Go', group: 'languages', re: /\bgolang\b|(?:^|[\s,;/()•])Go(?:$|[\s,;/()•])/, caseSensitive: true },
  { key: 'java', label: 'Java', group: 'languages', re: /\bjava\b(?!script)/i },
  { key: 'cpp', label: 'C++', group: 'languages', re: /(?:^|[\s,;/()])C\+\+(?:$|[\s,;/().])/i },
  { key: 'rust', label: 'Rust', group: 'languages', re: /\brust\b/i },
  { key: 'csharp', label: 'C#', group: 'languages', re: /(?:^|[\s,;/()])C#(?:$|[\s,;/().])/i },
  { key: 'c', label: 'C', group: 'languages', re: /\bC\/C\+\+\b|\bC\s*\+\+\s*\/\s*C\b|(?:^|[\s,;/()])C(?=\s*[,/;)])/, caseSensitive: true },
  { key: 'bash', label: 'Bash / Shell', group: 'languages', re: /\b(?:bash|shell scripting|zsh|powershell)\b/i },
  { key: 'kotlin', label: 'Kotlin', group: 'languages', re: /\bkotlin\b/i },
  { key: 'swift', label: 'Swift', group: 'languages', re: /\bswift\b(?!\s+response)/i },
  { key: 'scala', label: 'Scala', group: 'languages', re: /\bscala\b/i },
  { key: 'ruby', label: 'Ruby', group: 'languages', re: /\bruby\b/i },

  // Frameworks & Data
  { key: 'react', label: 'React', group: 'frameworks_data', re: /\breact(?:\.js|js)?\b(?!\s+to\b|\s+quickly|\s+with)/i },
  { key: 'postgres', label: 'PostgreSQL', group: 'frameworks_data', re: /\b(?:postgresql|postgres)\b/i },
  { key: 'nodejs', label: 'Node.js', group: 'frameworks_data', re: /\bnode\.?js\b/i },
  { key: 'redis', label: 'Redis', group: 'frameworks_data', re: /\bredis\b/i },
  { key: 'kafka', label: 'Kafka', group: 'frameworks_data', re: /\bkafka\b/i },
  { key: 'pytorch', label: 'PyTorch', group: 'frameworks_data', re: /\bpytorch\b/i },
  { key: 'graphql', label: 'GraphQL', group: 'frameworks_data', re: /\bgraphql\b/i },
  { key: 'grpc', label: 'gRPC', group: 'frameworks_data', re: /\bgrpc\b/i },
  { key: 'nextjs', label: 'Next.js', group: 'frameworks_data', re: /\bnext\.?js\b/i },
  { key: 'spark', label: 'Apache Spark', group: 'frameworks_data', re: /\b(?:apache\s+)?spark\b|\bpyspark\b/i },
  { key: 'fastapi', label: 'FastAPI', group: 'frameworks_data', re: /\bfastapi\b/i },
  { key: 'django', label: 'Django', group: 'frameworks_data', re: /\bdjango\b/i },
  { key: 'spring', label: 'Spring Boot', group: 'frameworks_data', re: /\bspring\s*(?:boot|framework)\b/i },
  { key: 'mongodb', label: 'MongoDB', group: 'frameworks_data', re: /\bmongodb\b/i, companyMatch: 'mongodb' },
  { key: 'tensorflow', label: 'TensorFlow', group: 'frameworks_data', re: /\btensorflow\b/i },
  { key: 'airflow', label: 'Airflow', group: 'frameworks_data', re: /\b(?:apache\s+)?airflow\b/i },
  { key: 'snowflake', label: 'Snowflake', group: 'frameworks_data', re: /\bsnowflake\b/i, companyMatch: 'snowflake' },
  { key: 'databricks', label: 'Databricks', group: 'frameworks_data', re: /\bdatabricks\b/i, companyMatch: 'databricks' },

  // Cloud, Infra & DevOps
  { key: 'kubernetes', label: 'Kubernetes', group: 'cloud_devops', re: /\b(?:kubernetes|k8s)\b/i },
  { key: 'aws', label: 'AWS', group: 'cloud_devops', re: /\b(?:aws|amazon web services)\b/i },
  { key: 'docker', label: 'Docker', group: 'cloud_devops', re: /\bdocker\b/i },
  { key: 'linux', label: 'Linux', group: 'cloud_devops', re: /\blinux\b/i },
  { key: 'terraform', label: 'Terraform', group: 'cloud_devops', re: /\bterraform\b/i },
  { key: 'gcp', label: 'Google Cloud (GCP)', group: 'cloud_devops', re: /\b(?:gcp|google cloud(?: platform)?)\b/i },
  { key: 'cicd', label: 'CI/CD Pipelines', group: 'cloud_devops', re: /\bci\s*\/\s*cd\b|\bcontinuous integration\b/i },
  { key: 'git', label: 'Git', group: 'cloud_devops', re: /\bgit\b(?!hub|lab)/i },
  { key: 'azure', label: 'Microsoft Azure', group: 'cloud_devops', re: /\bazure\b/i },
  { key: 'prometheus', label: 'Prometheus', group: 'cloud_devops', re: /\bprometheus\b/i },
  { key: 'datadog', label: 'Datadog', group: 'cloud_devops', re: /\bdatadog\b/i, companyMatch: 'datadog' },
  { key: 'github_actions', label: 'GitHub Actions', group: 'cloud_devops', re: /\bgithub actions\b/i },
  { key: 'gitlab_ci', label: 'GitLab CI', group: 'cloud_devops', re: /\bgitlab\b/i, companyMatch: 'gitlab' },
  { key: 'ansible', label: 'Ansible', group: 'cloud_devops', re: /\bansible\b/i },
];

const TECH_GROUP_LABELS = {
  languages: 'Languages',
  frameworks_data: 'Frameworks & Data',
  cloud_devops: 'Cloud & DevOps',
};

const CREDENTIAL_RULES = [
  { key: 'bs_degree', label: "Bachelor's Degree (CS / STEM)", re: /\b(?:b\.?s\.?|bachelor'?s?(?:\s+of\s+science)?|undergraduate degree)\b.{0,45}\b(?:computer science|engineering|stem|math|physics|technical|related)\b|\b(?:computer science|engineering)\b.{0,30}\b(?:b\.?s\.?|bachelor'?s?)\b/i },
  { key: 'ms_degree', label: "Master's Degree (MS / MEng)", re: /\b(?:m\.?s\.?|m\.?eng\.?|master'?s?(?:\s+of\s+science)?)\b/i },
  { key: 'dod_clearance', label: 'Security Clearance Eligibility (Secret / TS)', re: /\b(?:security clearance|dod secret|ts\/sci|top secret|secret clearance|obtain and maintain a .{0,20}clearance)\b/i },
  { key: 'itar', label: 'ITAR / U.S. Person Export Control', re: /\b(?:itar|u\.?s\.?\s+person|export control(?:led)?|22 cfr)\b/i },
  { key: 'phd', label: 'PhD / Doctoral Track', re: /\b(?:ph\.?d\.?|doctoral degree)\b/i },
  { key: 'cloud_cert', label: 'Cloud Certifications (AWS / GCP / Azure)', re: /\b(?:aws certified|solutions architect|gcp certified|azure certified|cloud practitioner)\b/i },
  { key: 'k8s_cert', label: 'Kubernetes Certification (CKA / CKAD)', re: /\b(?:cka|ckad|cks|certified kubernetes)\b/i },
  { key: 'sec_cert', label: 'Security Certification (Security+ / CISSP)', re: /\b(?:security\+|cissp|ceh|comptia|gsec|oscp)\b/i },
];

const DOMAIN_TOPIC_RULES = [
  { key: 'distributed_systems', label: 'Distributed Systems & Scale', re: /\b(?:distributed systems?|high[- ]availability|microservices?|fault[- ]toleran|low[- ]latency|scalability)\b/i },
  { key: 'ai_ml', label: 'AI / ML & LLM Engineering', re: /\b(?:machine learning|artificial intelligence|\bllms?\b|large language model|generative ai|deep learning|inference|neural network)\b/i },
  { key: 'defense_autonomy', label: 'Defense, Robotics & Autonomy', re: /\b(?:autonom(?:y|ous)|robotics?|aerospace|defense|flight software|drones?|uav|spacecraft|sensor fusion)\b/i },
  { key: 'security', label: 'Security & Application Safety', re: /\b(?:application security|appsec|cybersecurity|cryptograph|zero[- ]trust|threat|vulnerabilit|infosec|iam|oauth)\b/i },
  { key: 'apis_devtools', label: 'APIs & Developer Infrastructure', re: /\b(?:rest(?:ful)? apis?|sdk|developer experience|developer tools|graphql|webhooks?|platform engineering|public api)\b/i },
  { key: 'observability_sre', label: 'Observability, SRE & Reliability', re: /\b(?:observability|telemetry|monitoring|incident response|sre|site reliability|slo|sli|on[- ]call)\b/i },
  { key: 'data_pipelines', label: 'Data Pipelines & Streaming', re: /\b(?:data pipeline|etl|real[- ]time streaming|event[- ]driven|data warehouse|lakehouse|batch processing)\b/i },
  { key: 'fintech_payments', label: 'FinTech, Payments & Ledger', re: /\b(?:fintech|payments? (?:infrastructure|platform|systems?|processing|api|products?|team|network)|payment rails|ledger|fraud detection|credit cards?|banking|settlement|billing (?:engine|systems?|platform))\b/i },
  { key: 'testing_qa', label: 'Automated Testing & Quality', re: /\b(?:unit test|integration test|end[- ]to[- ]end|test automation|selenium|playwright|pytest|jest|regression)\b/i },
  { key: 'compliance_privacy', label: 'Data Privacy & Standards (SOC 2 / HIPAA / GDPR)', re: /\b(?:soc\s*2|hipaa|gdpr|ccpa|pci[- ]dss|fedramp|iso\s*27001|nist)\b/i },
];

// ---------------------------------------------------------------------------
// Refined Role-Family Classifier
// ---------------------------------------------------------------------------

function classifyRoleFamily(job) {
  const title = String(job.title || '').toLowerCase();
  const cat = String(job.category || '').toLowerCase();

  if (/\b(?:security engineer|appsec|infosec|cybersecurity|trust & safety engineer|penetration)\b/.test(title)) {
    return 'Security Engineering';
  }
  if (/\b(?:embedded|firmware|robotics|flight software|hardware|fpga|avionics|controls engineer|perception)\b/.test(title)) {
    return 'Embedded, Robotics & Firmware';
  }
  if (/\b(?:forward deployed|solutions engineer|deployment engineer|customer engineer|sales engineer)\b/.test(title)) {
    return 'Forward Deployed & Solutions';
  }
  if (/\b(?:sre|site reliability|devops|infrastructure|cloud|platform engineer|systems engineer|network engineer|release engineer)\b/.test(title)) {
    return 'Infrastructure, Cloud & SRE';
  }
  if (/\b(?:machine learning|ml engineer|ai engineer|data scientist|data engineer|analytics engineer|research engineer|inference|nlp)\b/.test(title)) {
    return 'AI / ML & Data Engineering';
  }
  if (/\b(?:qa|sdet|test engineer|quality engineer|automation engineer|testfleet)\b/.test(title)) {
    return 'QA, Test & Automation';
  }
  if (/\b(?:ios|android|mobile|react native|flutter)\b/.test(title)) {
    return 'Mobile Engineering';
  }
  if (/\b(?:front[- ]?end|ui engineer|web engineer|design engineer)\b/.test(title)) {
    return 'Frontend & Web';
  }
  if (/\b(?:full[- ]?stack|product engineer)\b/.test(title)) {
    return 'Full Stack & Product';
  }
  if (cat.includes('data') || cat.includes('ai')) return 'AI / ML & Data Engineering';
  if (cat.includes('devops') || cat.includes('cloud')) return 'Infrastructure, Cloud & SRE';
  if (cat.includes('qa') || cat.includes('test')) return 'QA, Test & Automation';
  if (cat.includes('mobile')) return 'Mobile Engineering';
  if (cat.includes('frontend')) return 'Frontend & Web';
  if (cat.includes('full stack')) return 'Full Stack & Product';
  if (cat.includes('backend')) return 'Backend & Systems';
  return 'General Software Engineering';
}

// ---------------------------------------------------------------------------
// Clean Location / Hub Normalizer
// ---------------------------------------------------------------------------

function normalizeHubs(job) {
  const raw = String(job.location || '').trim();
  const mode = String(job.workMode || (job.isRemote ? 'Remote' : '')).toLowerCase();
  if (!raw && mode === 'remote') return ['Remote (US)'];
  if (!raw) return [];

  const parts = raw
    .split(/[;|•]+/)
    .map((p) => p.replace(/\((?:hq|hybrid|remote|on-?site)\)/gi, '').trim())
    .filter(Boolean);

  const hubs = new Set();
  for (const part of parts) {
    const low = part.toLowerCase();
    if (/\b(?:remote|americas)\b/.test(low) && !/\b(?:san francisco|new york|seattle|austin|boston|chicago|los angeles|denver)\b/.test(low)) {
      hubs.add('Remote (US)');
    } else if (/\b(?:san francisco|bay area|palo alto|mountain view|menlo park|sunnyvale|santa clara|san jose|redwood city|san mateo|foster city|oakland|newark,\s*ca|cupertino|south san francisco)\b/.test(low)) {
      hubs.add('SF Bay Area, CA');
    } else if (/\b(?:new york|york city|nyc|brooklyn|manhattan)\b/.test(low) || /\byork,\s*ny\b/.test(low)) {
      hubs.add('New York City, NY');
    } else if (/\b(?:costa mesa|irvine|los angeles|el segundo|hawthorne|long beach|torrance|santa monica|culver city|burbank|pasadena|orange county)\b/.test(low)) {
      hubs.add('Greater Los Angeles / OC, CA');
    } else if (/\b(?:seattle|bellevue|redmond|kirkland)\b/.test(low)) {
      hubs.add('Seattle Metro, WA');
    } else if (/\b(?:washington,?\s*dc|arlington|reston|herndon|mclean|tyson|bethesda|silver spring|alexandria)\b/.test(low)) {
      hubs.add('Washington, D.C. Metro');
    } else if (/\b(?:boston|cambridge,\s*ma|somerville|waltham)\b/.test(low)) {
      hubs.add('Boston Metro, MA');
    } else if (/\b(?:denver|boulder|broomfield)\b/.test(low)) {
      hubs.add('Denver / Boulder, CO');
    } else if (/\b(?:austin)\b/.test(low)) {
      hubs.add('Austin, TX');
    } else if (/\b(?:chicago)\b/.test(low)) {
      hubs.add('Chicago, IL');
    } else if (/\b(?:atlanta)\b/.test(low)) {
      hubs.add('Atlanta, GA');
    } else if (/\b(?:tempe|phoenix|scottsdale|mesa,\s*az)\b/.test(low)) {
      hubs.add('Phoenix Metro, AZ');
    } else if (/\b(?:ann arbor|detroit)\b/.test(low)) {
      hubs.add('Ann Arbor / Detroit, MI');
    } else if (/\b(?:columbus,\s*oh)\b/.test(low)) {
      hubs.add('Columbus, OH');
    } else if (/\b(?:san diego)\b/.test(low)) {
      hubs.add('San Diego, CA');
    } else if (/\b(?:united states|usa)\b/.test(low) && mode === 'remote') {
      hubs.add('Remote (US)');
    } else if (/^california$/i.test(part.trim())) {
      hubs.add('California (Multiple / HQ)');
    } else {
      const cleaned = part.replace(/,\s*united states(?: of america)?$/i, '').trim();
      if (cleaned && cleaned.length <= 36) hubs.add(cleaned);
    }
  }
  return Array.from(hubs);
}

// ---------------------------------------------------------------------------
// Compensation Band Builder (strictly USD YEAR disclosed, n >= 2 per group)
// ---------------------------------------------------------------------------

function extractValidAnnualSalary(job) {
  if (!job.salaryDisclosed || !job.salary) return null;
  const { min, max, currency, unit } = job.salary;
  const cur = String(currency || 'USD').toUpperCase();
  const u = String(unit || 'YEAR').toUpperCase();
  if (cur !== 'USD' || u !== 'YEAR') return null;
  const lo = Number(min);
  const hi = Number(max || min);
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) return null;
  if (lo < 30000 || hi < lo || hi > 1000000) return null;
  return { min: Math.round(lo), max: Math.round(hi), midpoint: Math.round((lo + hi) / 2) };
}

function summarizeCompensationGroups(records, keyFn) {
  const buckets = new Map();
  for (const r of records) {
    const k = keyFn(r);
    if (!k) continue;
    if (!buckets.has(k)) buckets.set(k, []);
    buckets.get(k).push(r.sal);
  }
  const rows = [];
  for (const [label, sals] of buckets.entries()) {
    if (sals.length < 2) continue; // strict minimum n >= 2
    rows.push({
      label,
      sampleSize: sals.length,
      min: median(sals.map((s) => s.min)),
      medianMidpoint: median(sals.map((s) => s.midpoint)),
      max: median(sals.map((s) => s.max)),
      floorMin: Math.min(...sals.map((s) => s.min)),
      ceilingMax: Math.max(...sals.map((s) => s.max)),
      currency: 'USD',
      unit: 'YEAR',
    });
  }
  rows.sort((a, b) => b.medianMidpoint - a.medianMidpoint);
  return rows;
}

// ---------------------------------------------------------------------------
// Main Generator
// ---------------------------------------------------------------------------

function generatePulse() {
  if (!fs.existsSync(JOBS_JSON_PATH)) {
    throw new Error(`Missing jobs snapshot at ${JOBS_JSON_PATH}`);
  }

  const raw = JSON.parse(fs.readFileSync(JOBS_JSON_PATH, 'utf8'));
  const allJobs = Array.isArray(raw) ? raw : raw.jobs || [];
  const todayIso = new Date().toISOString().split('T')[0];
  const nowIso = new Date().toISOString();
  const isoWeek = getIsoWeekKey(new Date());

  const activeJobs = allJobs.filter((j) => isJobActive(j, todayIso));
  const total = activeJobs.length;
  const hygieneDroppedInactive = allJobs.length - total;

  // Headline counts
  const uniqueCompanies = new Set(activeJobs.map((j) => String(j.company || '').trim()).filter(Boolean));
  const workModeCounts = { remote: 0, hybrid: 0, onsite: 0 };
  const dateList = [];

  const validSalaryRecords = [];
  let salaryHygieneDropped = 0;
  let selfMentionExclusions = 0;

  const techCounts = new Map();
  const credCounts = new Map();
  const topicCounts = new Map();
  const roleFamilyCounts = new Map();
  const locationCounts = new Map();
  const employerBuckets = new Map();

  for (const job of activeJobs) {
    if (job.datePosted) dateList.push(String(job.datePosted).slice(0, 10));

    // Work mode
    const wm = String(job.workMode || (job.isRemote ? 'Remote' : 'On-site')).toLowerCase();
    if (wm === 'remote') workModeCounts.remote++;
    else if (wm === 'hybrid') workModeCounts.hybrid++;
    else workModeCounts.onsite++;

    // Role family
    const roleFamily = classifyRoleFamily(job);
    roleFamilyCounts.set(roleFamily, (roleFamilyCounts.get(roleFamily) || 0) + 1);

    // Salary (strictly USD YEAR explicit disclosed)
    const sal = extractValidAnnualSalary(job);
    if (sal) {
      validSalaryRecords.push({ job, sal, roleFamily });
    } else if (job.salaryDisclosed) {
      salaryHygieneDropped++;
    }

    // Locations
    for (const hub of normalizeHubs(job)) {
      locationCounts.set(hub, (locationCounts.get(hub) || 0) + 1);
    }

    // Employers
    const companyName = String(job.company || 'Unknown').trim();
    if (!employerBuckets.has(companyName)) {
      employerBuckets.set(companyName, {
        company: companyName,
        logo: job.companyLogo || '',
        website: job.companyWebsite || '',
        atsProvider: job.atsProvider || '',
        activeCount: 0,
        disclosedPayCount: 0,
        remoteCount: 0,
      });
    }
    const emp = employerBuckets.get(companyName);
    emp.activeCount++;
    if (sal) emp.disclosedPayCount++;
    if (wm === 'remote') emp.remoteCount++;
    if (!emp.logo && job.companyLogo) emp.logo = job.companyLogo;

    // Text corpus for tool/credential/domain scanning (strip EEO boilerplate)
    const skillsText = Array.isArray(job.skills) ? job.skills.join(', ') : '';
    const cleanedDesc = stripBoilerplate(job.description || '');
    const fullScanText = `${job.title || ''} ${skillsText} ${cleanedDesc}`;
    const companyNorm = normalizeToken(companyName);

    // Tech stack scan with self-mention exclusion
    for (const rule of TECH_STACK_RULES) {
      if (rule.companyMatch && companyNorm.includes(rule.companyMatch)) {
        if (rule.re.test(fullScanText)) selfMentionExclusions++;
        continue;
      }
      if (normalizeToken(rule.label) === companyNorm) {
        if (rule.re.test(fullScanText)) selfMentionExclusions++;
        continue;
      }
      if (rule.re.test(fullScanText)) {
        techCounts.set(rule.key, (techCounts.get(rule.key) || 0) + 1);
      }
    }

    // Credentials scan
    for (const rule of CREDENTIAL_RULES) {
      if (rule.re.test(fullScanText)) {
        credCounts.set(rule.key, (credCounts.get(rule.key) || 0) + 1);
      }
    }

    // Domain topics scan (on boilerplate-stripped description + title)
    const topicScanText = `${job.title || ''} ${cleanedDesc}`;
    for (const rule of DOMAIN_TOPIC_RULES) {
      if (rule.re.test(topicScanText)) {
        topicCounts.set(rule.key, (topicCounts.get(rule.key) || 0) + 1);
      }
    }
  }

  dateList.sort();
  const disclosedCount = validSalaryRecords.length;
  const disclosedPaySharePct = total > 0 ? round1((disclosedCount / total) * 100) : 0;
  const overallMedianBaseMidpoint = median(validSalaryRecords.map((r) => r.sal.midpoint));

  const pct = (n) => (total > 0 ? round1((n / total) * 100) : 0);

  // Build output arrays
  const techStack = TECH_STACK_RULES.map((rule) => {
    const count = techCounts.get(rule.key) || 0;
    return {
      key: rule.key,
      label: rule.label,
      group: rule.group,
      groupLabel: TECH_GROUP_LABELS[rule.group],
      count,
      sharePct: pct(count),
    };
  })
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  const credentials = CREDENTIAL_RULES.map((rule) => {
    const count = credCounts.get(rule.key) || 0;
    return {
      key: rule.key,
      label: rule.label,
      count,
      sharePct: pct(count),
    };
  })
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count);

  const domainTopics = DOMAIN_TOPIC_RULES.map((rule) => {
    const count = topicCounts.get(rule.key) || 0;
    return {
      key: rule.key,
      label: rule.label,
      count,
      sharePct: pct(count),
    };
  })
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count);

  const roleFamilies = Array.from(roleFamilyCounts.entries())
    .map(([label, count]) => ({ label, count, sharePct: pct(count) }))
    .sort((a, b) => b.count - a.count);

  const topLocations = Array.from(locationCounts.entries())
    .map(([location, count]) => ({ location, count, sharePct: pct(count) }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);

  const topEmployers = Array.from(employerBuckets.values())
    .sort((a, b) => b.activeCount - a.activeCount || a.company.localeCompare(b.company))
    .slice(0, 15);

  const compBySeniority = summarizeCompensationGroups(validSalaryRecords, (r) => r.job.experienceLevel || 'Entry Level');
  const compByRoleFamily = summarizeCompensationGroups(validSalaryRecords, (r) => r.roleFamily);

  // Append-only real weekly history (data/pulse-history.json)
  let history = [];
  if (fs.existsSync(HISTORY_JSON_PATH)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(HISTORY_JSON_PATH, 'utf8'));
      if (Array.isArray(parsed)) history = parsed;
    } catch {
      history = [];
    }
  }

  const currentHistoryEntry = {
    isoWeek,
    recordedAt: nowIso,
    activeJobs: total,
    uniqueEmployers: uniqueCompanies.size,
    disclosedPayCount: disclosedCount,
    disclosedPaySharePct,
    medianBaseMidpoint: overallMedianBaseMidpoint,
    remotePct: pct(workModeCounts.remote),
    hybridPct: pct(workModeCounts.hybrid),
    onsitePct: pct(workModeCounts.onsite),
  };

  const existingIdx = history.findIndex((h) => h && h.isoWeek === isoWeek);
  if (existingIdx >= 0) {
    history[existingIdx] = currentHistoryEntry;
  } else {
    history.push(currentHistoryEntry);
  }
  history.sort((a, b) => String(a.isoWeek).localeCompare(String(b.isoWeek)));
  if (history.length > MAX_HISTORY_WEEKS) {
    history = history.slice(history.length - MAX_HISTORY_WEEKS);
  }

  fs.mkdirSync(path.dirname(HISTORY_JSON_PATH), { recursive: true });
  fs.writeFileSync(HISTORY_JSON_PATH, JSON.stringify(history, null, 2) + '\n', 'utf8');

  // Compute genuine week-over-week deltas ONLY when a prior week exists
  const priorWeeks = history.filter((h) => h && h.isoWeek < isoWeek);
  const priorWeek = priorWeeks.length > 0 ? priorWeeks[priorWeeks.length - 1] : null;

  const deltas = priorWeek
    ? {
        comparedToWeek: priorWeek.isoWeek,
        activeJobs: total - priorWeek.activeJobs,
        uniqueEmployers: uniqueCompanies.size - priorWeek.uniqueEmployers,
        disclosedPaySharePct: round1(disclosedPaySharePct - priorWeek.disclosedPaySharePct),
        medianBaseMidpoint:
          overallMedianBaseMidpoint !== null && priorWeek.medianBaseMidpoint !== null
            ? overallMedianBaseMidpoint - priorWeek.medianBaseMidpoint
            : null,
        remotePct: round1(pct(workModeCounts.remote) - priorWeek.remotePct),
      }
    : null;

  const pulse = {
    isoWeek,
    weekLabel: formatWeekLabel(isoWeek),
    generatedAt: nowIso,
    syncDate: todayIso,
    dateRange: {
      earliestPosted: dateList[0] || todayIso,
      latestPosted: dateList[dateList.length - 1] || todayIso,
    },
    hasPriorWeek: Boolean(priorWeek),
    historyWeeksRecorded: history.length,
    deltas,
    kpis: {
      activeJobs: total,
      uniqueEmployers: uniqueCompanies.size,
      disclosedPayCount: disclosedCount,
      disclosedPaySharePct,
      overallMedianBaseMidpoint,
      overallMedianSampleSize: disclosedCount,
      workMode: {
        remote: { count: workModeCounts.remote, pct: pct(workModeCounts.remote) },
        hybrid: { count: workModeCounts.hybrid, pct: pct(workModeCounts.hybrid) },
        onsite: { count: workModeCounts.onsite, pct: pct(workModeCounts.onsite) },
      },
    },
    techStackGroups: [
      { key: 'languages', label: TECH_GROUP_LABELS.languages },
      { key: 'frameworks_data', label: TECH_GROUP_LABELS.frameworks_data },
      { key: 'cloud_devops', label: TECH_GROUP_LABELS.cloud_devops },
    ],
    techStack,
    credentials,
    domainTopics,
    roleFamilies,
    compensation: {
      currency: 'USD',
      unit: 'YEAR',
      totalDisclosedSampleSize: disclosedCount,
      bySeniority: compBySeniority,
      byRoleFamily: compByRoleFamily,
    },
    topLocations,
    topEmployers,
    history: history.map((h) => ({
      isoWeek: h.isoWeek,
      activeJobs: h.activeJobs,
      uniqueEmployers: h.uniqueEmployers,
      disclosedPaySharePct: h.disclosedPaySharePct,
      medianBaseMidpoint: h.medianBaseMidpoint,
    })),
    methodology: {
      sourceUrl: 'https://www.freshcommits.com/jobs',
      sampleScope: `${total} active US entry-level, new grad, and internship software engineering requisitions across ${uniqueCompanies.size} verified direct-ATS employers (posted ${dateList[0] || todayIso} to ${dateList[dateList.length - 1] || todayIso}).`,
      hygieneFilters: [
        `Active-only filter: excluded ${hygieneDroppedInactive} expired or dead-link records before aggregation.`,
        'Self-mention exclusion: skipped counting tools matching the employer’s own company name (e.g., Databricks mentioning Databricks, MongoDB mentioning MongoDB).',
        'Boilerplate stripping: removed trailing Equal Employment Opportunity (EEO), affirmative action, and disability-accommodation footers prior to domain-topic scanning.',
        'Compensation hygiene: included only explicit employer-disclosed USD annual base salary ranges ($30,000–$1,000,000/yr) and omitted groups with fewer than 2 postings (n < 2).',
      ],
      limitations: [
        'FreshCommits tracks curated direct-ATS boards (primarily Greenhouse, Ashby, and Lever); large enterprises running Workday, iCIMS, or Taleo are underrepresented relative to the full US labor market.',
        'Compensation bands reflect employer-posted annual base salary only—equity grants (RSUs/options), sign-on bonuses, and hourly internship stipends are excluded.',
        'Tool and credential counts reflect explicit text mentions inside job descriptions; unlisted tools used internally are not captured.',
        'Weekly history is strictly append-only from real snapshots—no synthetic backfilling or estimated historical curves are generated.',
      ],
      selfMentionExclusions,
      compensationHygieneDropped: salaryHygieneDropped,
    },
  };

  fs.mkdirSync(path.dirname(PULSE_JSON_PATH), { recursive: true });
  fs.writeFileSync(PULSE_JSON_PATH, JSON.stringify(pulse, null, 2) + '\n', 'utf8');

  console.log(
    `[Pulse] Generated public/data/pulse.json (${isoWeek}) — ${total} active roles, ${uniqueCompanies.size} employers, ${disclosedCount} disclosed USD/yr bands (median midpoint $${overallMedianBaseMidpoint?.toLocaleString() || 'N/A'}), ${selfMentionExclusions} self-mentions excluded, history weeks=${history.length}.`
  );
}

generatePulse();
