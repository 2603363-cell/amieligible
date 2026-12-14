import type { Opportunity, OpportunityType } from "./opportunities";

// Fallback copy of the official-source directory, shown if stored data cannot be read.
const rows: [string, OpportunityType, string, string, string, string, string, string][] = [
  [
    "hec-active",
    "scholarship",
    "Active scholarships for Pakistani students",
    "Higher Education Commission · Pakistan",
    "Pakistan + overseas",
    "Undergraduate · postgraduate · PhD",
    "HEC publishes current national and overseas scholarship calls here, including official deadlines and application routes.",
    "https://www.hec.gov.pk/english/services/students/HRD/Pages/Active-Scholarships.aspx",
  ],
  [
    "hec-directory",
    "scholarship",
    "HEC scholarships and grants directory",
    "Higher Education Commission · Pakistan",
    "Pakistan + international",
    "National · international · need-based · fellowships",
    "Browse HEC’s scholarship and grant programmes. Open each notice to confirm who can apply and whether applications are open.",
    "https://www.hec.gov.pk/english/scholarshipsgrants/pages/default.aspx",
  ],
  [
    "erasmus-mundus",
    "scholarship",
    "Erasmus Mundus Joint Masters",
    "European Union · international",
    "International",
    "Master’s · multiple disciplines",
    "Explore the current programme catalogue. Participating programmes publish their own requirements, scholarships and deadlines.",
    "https://erasmus-plus.ec.europa.eu/opportunities/individuals/students/erasmus-mundus-joint-masters",
  ],
  [
    "nust-admissions",
    "admission",
    "NUST admissions",
    "National University of Sciences and Technology · Pakistan",
    "Islamabad · Pakistan",
    "Undergraduate · master’s · PhD",
    "NUST updates its programme pages, entry routes, dates and application instructions on its official admissions site.",
    "https://nust.edu.pk/admissions/",
  ],
  [
    "lums-admissions",
    "admission",
    "LUMS admissions",
    "Lahore University of Management Sciences · Pakistan",
    "Lahore · Pakistan",
    "Undergraduate · graduate",
    "View current programmes, application dates, financial aid information and application steps from LUMS.",
    "https://admission.lums.edu.pk/",
  ],
  [
    "pu-admissions",
    "admission",
    "Punjab University admissions",
    "University of the Punjab · Pakistan",
    "Lahore · Pakistan",
    "Undergraduate · postgraduate · PhD",
    "Check the university’s latest admission notices and open its official application portal.",
    "https://pu.edu.pk/home/admission",
  ],
  [
    "daad-programmes",
    "admission",
    "Study programmes in Germany",
    "DAAD · international study",
    "Germany · international applicants",
    "Bachelor’s · master’s · PhD · short courses",
    "DAAD’s programme finder lists current study options for international students, with filters for subject, degree and teaching language.",
    "https://www2.daad.de/deutschland/studienangebote/international-programmes/en/",
  ],
  [
    "njp-jobs",
    "job",
    "Government jobs across Pakistan",
    "National Jobs Portal · Government of Pakistan",
    "Pakistan · federal and provincial",
    "Public sector · all disciplines",
    "Browse vacancies from verified government organisations. NJP shows current live jobs, eligibility and application instructions.",
    "https://www.njp.gov.pk/index.php/jobs/live",
  ],
  [
    "un-careers",
    "internship",
    "United Nations jobs and internships",
    "United Nations Careers · international",
    "International",
    "Jobs · internships · early-career",
    "Search current UN openings by location and job family. Read the official notice for eligibility, dates and how to apply.",
    "https://careers.un.org/",
  ],
  [
    "njp-internships",
    "internship",
    "Pakistan internships and early-career roles",
    "National Jobs Portal · Government of Pakistan",
    "Pakistan",
    "Internships · entry-level · public service",
    "Search the official government job board for current internship and entry-level announcements.",
    "https://www.njp.gov.pk/index.php/jobs",
  ],
];

export function directoryItem(r: {
  id: string;
  type: OpportunityType;
  name: string;
  provider: string;
  region: string;
  field: string;
  summary: string;
  url: string;
}): Opportunity {
  return {
    ...r,
    isSource: true,
    location: r.region,
    applyUrl: "",
    salaryText: "",
    educationRequired: "",
    experienceRequired: "",
    deadline: null,
    publishedAt: null,
    lastCheckedAt: null,
    sourceName: r.provider,
    levels: [],
    workMode: "",
  };
}

export const fallbackDirectory: Opportunity[] = rows.map(
  ([id, type, name, provider, region, field, summary, url]) =>
    directoryItem({ id, type, name, provider, region, field, summary, url }),
);
