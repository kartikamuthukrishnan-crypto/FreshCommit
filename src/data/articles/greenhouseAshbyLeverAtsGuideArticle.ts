import { CareerArticle } from '../careerArticles';
import { AUTHOR_ENTITIES } from '../authorEntities';

export const GREENHOUSE_ASHBY_LEVER_ATS_GUIDE_ARTICLE: CareerArticle = {
  id: 'greenhouse-ashby-lever-ats-guide-junior-swe',
  tag: 'ATS & Application Mechanics',
  readTime: '14 min read',
  publishedDate: 'December 2026',
  lastUpdatedDate: 'December 2026',
  author: AUTHOR_ENTITIES['akhil-vasu'],
  reviewer: AUTHOR_ENTITIES['jishaka-jose'],
  title: 'Greenhouse, Ashby & Lever ATS Guide for Junior SWEs (2026)',
  subtitle:
    'Learn how Greenhouse, Ashby, and Lever actually parse resumes, run auto-reject knockout questions, and merge duplicate applications for US 0–2 YoE SWE roles.',
  summary:
    'No. Based on official platform documentation, Greenhouse, Ashby, and Lever do not score resume keywords to automatically reject software engineering candidates. Automated rejections come from structured application questions (such as Yes/No work-authorization, location, or graduation-window fields), while recruiters use parsed resume text to search and review applications manually.',
  heroImage: {
    src: '/assets/blog/greenhouse-ashby-lever-ats-hero.jpg',
    alt: 'Early-career software engineer reviewing a clean single-column printed resume beside a laptop displaying a direct ATS job application form',
    caption:
      'Modern tech employers on Greenhouse, Ashby, and Lever rely on text-selectable resumes and structured screening questions rather than automated keyword rejection bots.',
    width: 1376,
    height: 768,
  },
  highlights: [
    'Live 160-Role US Audit (Nov 14 – Dec 28, 2026): 130 active openings on Greenhouse (81.3%), 23 on Ashby (14.4%), and 7 on Lever (4.4%) across 41 employers',
    'No Keyword Auto-Reject Bots: Official docs confirm auto-rejections fire on structured Yes/No, Single-select, and Multi-select knockout questions—not free-text boxes or keyword scores',
    'Resume Parsing Rules: Text-selectable PDF or DOCX under 2.5 MB parses cleanly across all three platforms; image-based PNG/JPG uploads remain unparsed on Lever',
    'The 2-Role Focus Rule: Lever groups multi-role submissions under one email profile as separate "opportunities," and Ashby flags duplicate profiles for side-by-side merging',
    'Practical 2026–2027 Checklist: 10-second copy-paste test, accurate CPT/OPT/STEM OPT answers, and avoiding third-party aggregator reposts',
  ],
  sections: [
    {
      heading: '1. Quick Answer: Do Greenhouse, Ashby, or Lever Auto-Reject Resumes for Missing Keywords?',
      content: [
        'No. Based on official platform documentation, Greenhouse, Ashby, and Lever do not score resume keywords to automatically reject software engineering candidates. Automated rejections come from structured application questions (such as Yes/No work-authorization, location, or graduation-window fields), while recruiters use parsed resume text to search and review applications manually.',
        'That distinction matters heading into 2027 hiring cycles. Many entry-level engineers spend hours rewriting resumes to chase imaginary "ATS match scores," yet miss the real submission blockers: answering a knockout dropdown inaccurately, uploading an image-based PDF that parses blank, or applying to five unrelated roles inside one shared company profile.',
      ],
      image: {
        src: '/assets/blog/ats-knockout-rules-workflow.jpg',
        alt: 'Three-stage editorial diagram showing modern tech ATS screening: Stage 1 Resume Parse with PDF/DOCX text, Stage 2 Knockout Rules for Location and Work Auth, and Stage 3 Human Review recruiter screen',
        caption:
          'Modern direct-ATS pipelines separate text parsing from structured knockout filters before routing eligible applications to a human recruiter.',
        width: 1376,
        height: 768,
      },
      callout: {
        type: 'note',
        title: 'Scope & Platform Configuration Notice',
        text: 'Applicant Tracking System (ATS) behavior depends on which subscription tier and workflow settings an employer turns on. Auto-reject rules, assessment triggers, sponsorship policies, and review timelines vary by company, team, level, and location. This guide explains documented vendor mechanics and live US posting patterns for educational purposes.',
      },
    },
    {
      heading: '2. Why These 3 ATS Platforms Dominate Modern Tech Hiring (FreshCommits 160-Job Audit)',
      content: [
        'In FreshCommits’ latest live audit of 160 active US early-career software engineering postings (November 14 – December 28, 2026) across 41 employers, 130 openings (81.3%) run on Greenhouse, 23 (14.4%) on Ashby, and 7 (4.4%) on Lever. Understanding these three boards covers the core workflow for modern US product-tech applications.',
        'FreshCommits’ automated feed syncs structured JSON directly from Greenhouse, Ashby, and Lever—so Fortune 500 enterprises, banks, and legacy contractors running Workday, iCIMS, or Taleo sit outside this 160-role count. If you are also applying to enterprise Workday portals, read our companion Workday ATS resume formatting guide at /insights/workday-ats-resume-formatting-junior-swe-2026.',
        'Notice the work-mode difference inside this December 2026 snapshot: 22 of 23 Ashby postings (95.7%) are Hybrid or Remote (driven by distributed AI and startup teams like Pinecone, Baseten, ElevenLabs, Linear, Cohere, Ramp, Plaid, OpenAI, Render, Notion, and Replit). By contrast, 111 of 130 Greenhouse postings (85.4%) are On-site, heavily weighted toward major HQ hubs and hardware/defense teams such as Anduril, Waymo, Nuro, Roblox, and Stripe.',
        'Sample transparency note: Lever’s 7 audited openings come from 3 employers (Palantir, Zoox, and Spotify), so treat Lever’s work-mode split as snapshot-specific rather than universal across every Lever customer. Across all 160 active roles, 126 postings (78.8%) disclose an annual base salary range.',
      ],
      table: {
        headers: [
          'ATS Platform',
          'Postings (n / %)*',
          'Unique Employers',
          'Level Split (Entry / Intern / New Grad)',
          'Work Mode (On-site / Hybrid / Remote)',
          'Disclosed Annual Pay',
        ],
        rows: [
          [
            'Greenhouse',
            '130 (81.3%)',
            '27',
            '117 / 12 / 1',
            '111 / 4 / 15',
            '105 (80.8%)',
          ],
          [
            'Ashby',
            '23 (14.4%)',
            '11',
            '23 / 0 / 0',
            '1 / 10 / 12',
            '18 (78.3%)',
          ],
          [
            'Lever',
            '7 (4.4%)',
            '3',
            '6 / 1 / 0',
            '2 / 4 / 1',
            '3 (42.9%)',
          ],
        ],
      },
    },
    {
      heading: '3. Side-by-Side Comparison: Resume Parsing, Knockout Rules & Duplicate Handling',
      content: [
        'Greenhouse, Ashby, and Lever all parse uploaded resumes into searchable fields and support automated rejection rules on structured application questions. Where they differ is where those rules live (per-job vs. global), how duplicate email submissions behave, and which file formats lose readable text during ingestion.',
        'Greenhouse — Structured Question Auto-Reject: On Greenhouse Plus and Pro plans, recruiters attach Auto-Reject rules only to three structured question types: Yes/No, Single-select (dropdown or radio button), and Multi-select (checkboxes). Official Greenhouse documentation notes that free-text boxes cannot trigger auto-reject rules because they require human review. When a rule fires—for example, answering "No" to an on-site relocation requirement—Greenhouse immediately marks the application rejected, assigns a reason, and can dispatch a scheduled rejection email. Hiring teams generally do not receive standard "new application" alerts for auto-rejected submissions.',
        'Ashby — Global Questions & Automated Stage Actions: Ashby lets fast-growing tech teams configure Global Application Questions paired with Global Auto-Reject Rules across multiple roles at once. If a company requires US work authorization or residence in eligible states, one global rule can archive non-qualifying applicants across every open engineering board. Ashby also supports Automated Activities inside interview plans—automatically sending emails, scheduling links, questionnaires, or coding assessments when a candidate enters a pipeline stage. Check your spam folder within 48 hours of submitting on Ashby so you never miss an automated link.',
        'Lever — Single Master Profile & Separate Opportunities: Lever prevents duplicate master candidate profiles when you apply using the exact same email address. Each additional job you submit at that company creates a separate "opportunity" linked under the same master profile—so a recruiter reviewing your backend application can also see the other engineering or product roles you submitted. Lever parses .pdf, .docx, .txt, and .rtf files, but cannot extract text from image-based files such as PNG or JPG; those attach visually without populating searchable fields.',
      ],
      table: {
        headers: [
          'Feature',
          'Greenhouse',
          'Ashby',
          'Lever',
          'Workday (Contrast)',
        ],
        rows: [
          [
            'Supported Resume Formats',
            '.pdf, .docx, .doc, .rtf, .txt (up to 100 MB; best parsing under 2.5 MB)',
            'Standard text-based PDF / DOCX documents',
            '.pdf, .docx, .txt, .rtf (PNG/JPG images attach unparsed)',
            'Primarily .pdf and .docx into multi-step parsed form fields',
          ],
          [
            'Keyword Auto-Reject on Resumes?',
            'No — resume text populates searchable recruiter profiles only',
            'No — parses into searchable structured fields and upload metadata',
            'No — built around rapid human review and keyboard-shortcut triage',
            'No native keyword killer, though rigid parsing can scramble fields',
          ],
          [
            'What Triggers Auto-Reject?',
            'Structured Yes/No, Single-select, and Multi-select questions (Plus/Pro tiers)',
            'Role-specific or Global Application Questions with Global Auto-Reject Rules (higher tiers)',
            'Mandatory knockout questions routing non-qualifying answers directly to archive',
            'Knockouts tied to multi-step form dropdowns and qualification toggles',
          ],
          [
            'Free-Text Boxes Auto-Reject?',
            'No — official docs state free-text fields require human review',
            'Generally reserved for human review unless tied to structured choices',
            'Generally reserved for human review',
            'Usually reviewed manually unless paired with structured screening fields',
          ],
          [
            'Duplicate / Multi-Role Applications',
            'Linked inside company candidate records; recruiters see prior history',
            'Flags potential duplicates with side-by-side profile merge tools',
            'Prevents duplicate master profiles by exact email; creates separate opportunities per job',
            'Creates separate applications inside one candidate account login',
          ],
          [
            'Automated Stage Actions',
            'Assigned rejection reasons and automated rejection emails',
            'Automated Activities (emails, scheduling links, questionnaires, assessments)',
            'Stage transitions, notifications, and third-party assessment integrations',
            'Workflow emails and portal status updates',
          ],
        ],
      },
    },
    {
      heading: '4. Step-by-Step: Optimizing Your Upload & Answers Before Clicking Submit',
      content: [
        'Before clicking Submit on a Greenhouse, Ashby, or Lever board, focus on three practical steps: upload a text-selectable PDF or DOCX under 2.5 MB, answer every structured Yes/No and dropdown question truthfully, and apply to at most one or two closely aligned roles per company using one consistent email address.',
        'The 10-Second Copy-Paste Test: Skip multi-column templates exported from graphic-design apps as flattened images or tangled vector layers. Open your finished PDF, press Ctrl+A (Windows) or Cmd+A (Mac), and paste into Notepad or TextEdit. Confirm that your name, email, links, school, job titles, and dates appear as clean top-to-bottom text—with no missing lines or jumbled columns—and keep file size under 2.5 MB for reliable Greenhouse parsing. Need formatting help? Review our 1-page junior SWE resume formula (/insights/junior-swe-resume-ats-formula) and zero-experience resume guide (/insights/zero-experience-software-engineering-resume).',
        'Work Authorization, E-Verify & India/Global Note: On FreshCommits’ December 28, 2026 audit, 130 of 130 Greenhouse postings, 11 of 23 Ashby postings, and 7 of 7 Lever postings carry E-Verify employer flags, while 13 of 130 Greenhouse postings explicitly state visa sponsorship availability in job text. Always confirm exact sponsorship wording on the live employer form before applying. If you are applying from India for a US-only opening, US location and work-authorization knockouts will filter the application automatically unless the employer explicitly hires through an India entity or relocation track.',
        'The 2-Role Focus Rule: Stick to 1–2 closely aligned roles at the same employer within a 30-day window (for example, Software Engineer I, Backend and Software Engineer I, Full Stack). Applying to 5–8 unrelated teams at once signals guesswork inside a shared ATS profile. Always keep one consistent email address rather than trying to "reset" a rejection with a second account.',
      ],
      image: {
        src: '/assets/blog/ats-resume-pdf-parsing-comparison.jpg',
        alt: 'Minimalist editorial illustration comparing a clean single-column selectable PDF resume with a green checkmark against a fragmented multi-column layout with an amber warning icon',
        caption:
          'Single-column, text-selectable PDF or DOCX files preserve clean reading order when parsed into recruiter profiles on Greenhouse, Ashby, and Lever.',
        width: 1376,
        height: 768,
      },
      table: {
        headers: [
          'Form Field Type',
          'Can Auto-Reject?',
          'Best Practice for 0–2 YoE',
          'Common Mistake to Avoid',
        ],
        rows: [
          [
            'Work Authorization (Yes / No)',
            'Yes',
            'Answer truthfully based on current legal US work authorization (including active CPT/OPT/STEM OPT)',
            'Marking "No" to future sponsorship when you will need H-1B sponsorship later',
          ],
          [
            'Future Sponsorship (Yes / No)',
            'Yes',
            'Keep answers truthful and consistent across every role at the same company',
            'Switching sponsorship answers on a second application at the same employer',
          ],
          [
            'Location / Relocation (Dropdown / Yes-No)',
            'Yes',
            'Confirm whether you can meet the exact on-site/hybrid schedule or reside in an eligible US state',
            'Expecting remote work on a strict 5-day on-site engineering posting',
          ],
          [
            'Graduation Window (Dropdown / Select)',
            'Yes',
            'Match internship and new-grad cohort rules (e.g., Dec 2026 – June 2027 grad windows)',
            'Applying to a 2027 summer internship with an earlier graduation date expecting full-time conversion',
          ],
          [
            'GitHub / Portfolio Link (URL Text)',
            'No (human review)',
            'Paste direct HTTPS links to 2–3 deployed or README-documented projects',
            'Leaving private repos, broken URLs, or empty placeholder accounts',
          ],
          [
            'Free-Text "Why This Company?" (Text Area)',
            'No',
            'Write 2–3 specific sentences connecting your project work to the team’s product',
            'Pasting a generic multi-paragraph template mentioning another company’s name',
          ],
          [
            'Voluntary EEO Self-ID (Demographic)',
            'No',
            'Optional; separated from technical screening under US equal-opportunity compliance',
            'Assuming "Decline to answer" lowers your ranking',
          ],
        ],
      },
    },
    {
      heading: '5. Common Myths, Mistakes & Risks That Get Junior Engineers Filtered Out',
      content: [
        'The costliest ATS mistakes are self-inflicted: stuffing hidden white text into a resume, uploading design-tool image PDFs, guessing wrong on sponsorship dropdowns, using duplicate emails, or assuming voluntary EEO forms affect ranking. Focus on accuracy, readable structure, and active direct-company links instead.',
        '• Myth — "Hidden white-font keywords trick the ATS into passing me": When Greenhouse, Ashby, or Lever extracts text into a recruiter’s profile or preview pane, hidden white text turns completely visible—usually as a raw keyword dump at the bottom of the page. Hiring teams routinely reject candidates for attempting to game the parser.',
        '• Mistake — Uploading a screenshot, PNG, or flattened graphic-design PDF: Lever’s help documentation explicitly notes image files are not parsed for text. Skewed fonts, skill-meter progress bars, and icon-only contact headers also scramble email and phone extraction.',
        '• Mistake — Answering sponsorship questions optimistically to "just get a phone call": Marking "No sponsorship needed" when you are on F-1 OPT/STEM OPT and require future H-1B sponsorship creates a late-stage HR mismatch that can end the process right before an offer.',
        '• Myth — "Fast 48-hour rejections prove an AI bot hated my projects": Rapid rejections usually mean a structured Yes/No knockout rule fired at submit time, a role already entered final rounds, or a recruiter triaged incoming applications with a delayed rejection email. Verify whether a listing is still live using our guide to spotting ghost jobs (/insights/how-to-spot-ghost-tech-jobs-junior-developer-2026).',
        '• Risk — Relying on third-party "Easy Apply" aggregators: Scraped reposts can lag behind closed requisitions or omit required knockout dropdowns. Always apply directly on the official greenhouse.io, ashbyhq.com, or lever.co link.',
      ],
    },
    {
      heading: '6. Three Illustrative Scenarios: Real-Style Submissions on Greenhouse, Ashby & Lever',
      content: [
        'The three walkthroughs below are labeled Illustrative Scenarios grounded in documented ATS mechanics and FreshCommits’ audited dataset. They are hypothetical examples for learning purposes—not real candidate testimonials or guaranteed hiring outcomes.',
        'Illustrative Scenario 1 — CS New Grad Triggering a Greenhouse Location Knockout: A May 2027 CS new grad living in Texas applies to an on-site Greenhouse Software Engineer I role in California and clicks "No" on a Yes/No field asking whether they are willing to relocate within 60 days. Greenhouse’s Auto-Reject rule immediately marks the application rejected with a location reason and schedules a rejection email 24 hours later—no engineer sees the capstone repo. Better move: decide honestly before applying whether relocation works; if not, focus on verified remote or in-state openings.',
        'Illustrative Scenario 2 — Bootcamp Grad Applying to 5 Unrelated Roles on Lever: A bootcamp grad submits applications with the same email address within 20 minutes to five Lever openings at one company: Backend Engineer, Data Engineer, iOS Engineer, SRE, and Technical Product Manager. Lever attaches all five submissions as separate opportunities under one master profile. When the Backend recruiter opens that profile, the scattered list reads like guesswork. Better move: apply the 2-Role Focus Rule—target the 1–2 roles matching your real projects and leave unrelated tracks alone.',
        'Illustrative Scenario 3 — Career Switcher Uploading a Design-Tool Resume to Ashby: A career switcher exports a two-column resume containing star-rating skill meters as a flattened 4 MB PDF from a graphic-design app and uploads it to an Ashby startup posting. The file attaches visually, but missing text structure prevents clean field extraction for work history and searchable skills. Better move: rebuild as a single-column, text-selectable PDF or DOCX under 2.5 MB, pass the 10-second copy-paste test, and remove decorative rating bars.',
      ],
    },
    {
      heading: '7. The 5-Minute Pre-Submit ATS Checklist',
      content: [
        'Run through these six checks right before clicking Submit on any Greenhouse, Ashby, or Lever application. It takes five minutes and eliminates the most common preventable rejections without rewriting your entire resume from scratch.',
        '• Direct ATS URL confirmed: Application page sits on the employer’s official Greenhouse, Ashby, or Lever board rather than a scraped repost.',
        '• 10-second copy-paste test passed: Plain-text paste reads cleanly top-to-bottom with working email, phone, and HTTPS portfolio/GitHub links.',
        '• File format and size verified: Text-selectable .pdf or .docx under 2.5 MB (never PNG, JPG, or a flattened screenshot).',
        '• Structured knockout answers checked twice: Location, relocation, graduation window, and US work authorization/sponsorship selections are truthful and consistent.',
        '• 2-Role Focus Rule respected: No more than 1–2 closely aligned applications submitted to the same company using one consistent email address.',
        '• Inbox and spam check scheduled: Starred the confirmation email so automated Ashby/Greenhouse assessment or scheduling links do not land unread in spam.',
        'Ready to apply directly on verified employer boards? Browse active US 0–2 YoE listings in the FreshCommits Live Job Directory (/jobs).',
      ],
      callout: {
        type: 'note',
        title: 'Authoritative References & Primary Sources',
        text: 'Primary Vendor Documentation: Greenhouse Support & Product Docs (support.greenhouse.io / greenhouse.com) for supported resume formats (100 MB max / under 2.5 MB recommended parsing) and structured Auto-Reject rules (Yes/No, Single-select, Multi-select on Plus/Pro tiers); Ashby Documentation (docs.ashbyhq.com / ashbyhq.com) for Global Application Questions, Global Auto-Reject Rules, Automated Activities, and duplicate profile merging; and Lever Help Center (help.lever.co) for supported file parsing (no image-based PNG/JPG text extraction), email-keyed master profiles ("opportunities"), and knockout archiving.\nFreshCommits Live Dataset & Related Guides: public/data/jobs.json live audit of 160 active US early-career postings across 41 employers (November 14 – December 28, 2026) at /jobs; Workday ATS Resume Blueprint (/insights/workday-ats-resume-formatting-junior-swe-2026); 1-Page Junior SWE Resume Formula (/insights/junior-swe-resume-ats-formula); Zero-Experience Resume Guide (/insights/zero-experience-software-engineering-resume); and Ghost Jobs Guide (/insights/how-to-spot-ghost-tech-jobs-junior-developer-2026).',
      },
    },
    {
      heading: 'Q: Should I upload a PDF or a DOCX file to Greenhouse, Ashby, and Lever?',
      content: [
        'A clean, single-column, text-selectable PDF works reliably on all three platforms and keeps visual layout identical across recruiter screens. A simple .docx file also parses cleanly if your PDF fails the 10-second copy-paste test. Never upload PNG, JPG, or image-only PDFs.',
      ],
    },
    {
      heading: 'Q: If I get a rejection email at 2:00 AM or on a Sunday, was it an AI bot rejecting my resume?',
      content: [
        'Not necessarily. Greenhouse, Ashby, and Lever all allow recruiters to schedule automated rejection emails with a delay (for example, 24–72 hours) after either a human recruiter clicks reject during normal work hours or a structured Yes/No knockout question triggers an auto-reject rule.',
      ],
    },
    {
      heading: 'Q: Does my resume need to hit an "80% keyword match" from online ATS scanners?',
      content: [
        'No. Those percentage match scores are created by third-party resume-scanner tools, not by Greenhouse, Ashby, or Lever. Write clear, truthful bullets using the actual languages, frameworks, and tools listed in the job description so a human recruiter scanning your profile sees relevant work quickly.',
      ],
    },
    {
      heading: 'Q: What happens if I realize I made a typo in a dropdown answer right after hitting Submit?',
      content: [
        'On most Greenhouse, Ashby, and Lever forms, you cannot edit a submitted application yourself. Do not submit a duplicate application with a second email address. If it is a minor link or typo error, reply politely once to the confirmation email (if monitored) or send a brief correction note to the recruiting contact.',
      ],
    },
    {
      heading: 'Q: Do voluntary EEO questions (race, gender, veteran status, disability) affect whether I pass?',
      content: [
        'No. US Equal Employment Opportunity (EEO) self-identification responses are stored separately for anonymized compliance reporting and are excluded from auto-reject rules and hiring manager evaluations. Selecting "I do not wish to answer" carries no penalty.',
      ],
    },
    {
      heading: 'Q: Can I reapply to the same company on Greenhouse or Ashby after getting rejected?',
      content: [
        'Yes, when a different opening fits or after meaningful time has passed (commonly 6–12 months for the same level, depending on employer policy). Because your prior profile remains visible inside the company ATS, reapply only when your skills, graduation timing, or location eligibility genuinely changed.',
      ],
    },
    {
      heading: 'Q: Does applying on Greenhouse or Ashby work the same for remote roles open outside the US (such as India)?',
      content: [
        'The resume-parsing mechanics are identical worldwide, but the knockout questions differ by country entity. Most US-hosted Greenhouse, Ashby, and Lever listings on FreshCommits require US residence and work authorization; check the location block carefully before applying from India or elsewhere abroad.',
      ],
    },
  ],
};
