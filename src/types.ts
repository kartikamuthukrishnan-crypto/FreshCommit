export type ExperienceLevel = 'Entry Level' | 'New Grad' | 'Fresher' | 'Internship';
export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERN';
export type JobCategory = 'Frontend' | 'Backend' | 'Full Stack' | 'Mobile' | 'DevOps / Cloud' | 'Data / AI' | 'QA / Test' | 'Others' | 'Other';
export type JobSource = 'MANUAL_ADMIN' | 'AUTOMATED_SYNC' | 'EMPLOYER_POST' | 'SMARTRECRUITERS' | 'JOBPULSE_FEED';

export interface SalaryRange {
  min: number;
  max: number;
  currency: string;
  unit: 'YEAR' | 'MONTH' | 'HOUR';
  percentile25?: number;
  percentile50?: number;
  percentile75?: number;
  tierLabel?: string;
  roleLabel?: string;
}

export interface JobPosting {
  id: string;
  title: string;
  company: string;
  companyLogo?: string;
  companyWebsite?: string;
  location: string;
  isRemote: boolean;
  applicantLocationRequirements?: string; // e.g. "US" or "Worldwide"
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  experienceLevel: ExperienceLevel;
  maxYearsExperience: number; // 0 to 5 YoE
  category: JobCategory;
  employmentType: EmploymentType;
  salary: SalaryRange;
  salaryDisclosed?: boolean;
  description: string;
  descriptionHtml?: string;
  responsibilities: string[];
  qualifications: string[];
  skills: string[];
  applyUrl: string;
  datePosted: string; // ISO format: YYYY-MM-DD
  postedAt?: string; // Optional full ISO timestamp
  validThrough: string; // ISO format: YYYY-MM-DD
  source: JobSource;
  atsProvider?: string; // e.g. "SmartRecruiters", "Greenhouse", "Lever", "Ashby"
  atsVerified?: boolean; // True when an automated ATS sync confirmed this manual requisition is active on live company boards
  smartRecruitersId?: string;
  sourceUrl?: string;
  status: 'ACTIVE' | 'EXPIRED' | 'DRAFT';
  fingerprint: string; // company-title-location for strict deduplication
  viewsCount: number;
  featured?: boolean;
  workMode?: 'Remote' | 'Hybrid' | 'On-site';
  stemOptEVerified?: boolean; // True when company is enrolled in USCIS E-Verify and role qualifies for F-1 STEM OPT extension
  eVerify?: boolean;
  visaSponsorship?: boolean;
  usCitizenOnly?: boolean;
  closedReportCount?: number; // Count of candidates who reported this role closed/expired
  healthStatus?: 'HEALTHY' | 'DEAD_LINK' | 'CANDIDATE_REPORTED' | 'CHECKING';
  lastHealthCheckedAt?: string; // ISO string
}

export interface AdSenseConfig {
  publisherId: string; // e.g. "ca-pub-1234567890123456"
  enabled: boolean;
  testMode: boolean; // Show clean mockup ads vs real script injection
  headerAd: boolean;
  inFeedAd: boolean;
  detailSidebarAd: boolean;
  footerAd: boolean;
}

export interface SyncLog {
  id: string;
  timestamp: string;
  sourceName: string;
  rawJobsCount: number;
  passedRelevancyCount: number;
  duplicatesSkippedCount: number;
  manualOverridesCount?: number; // count of incoming ATS jobs that were dropped because a curated manual post already existed
  savedCount: number;
  details: string;
}

export interface SchemaValidationResult {
  isValid: boolean;
  missingFields: string[];
  warnings: string[];
  jsonLd: Record<string, any>;
}

export type AppTab =
  | 'jobs'
  | 'jobs-directory'
  | 'companies'
  | 'salary-guide'
  | 'pulse'
  | 'insights'
  | 'tools'
  | 'blueprints'
  | 'adsense-policy'
  | 'about'
  | 'contact'
  | 'admin'
  | 'terms'
  | 'privacy'
  | 'disclaimer'
  | 'cookie-policy';

