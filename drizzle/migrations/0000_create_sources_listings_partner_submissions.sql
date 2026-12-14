CREATE TABLE public.sources (
  id text PRIMARY KEY,
  kind text NOT NULL DEFAULT 'directory',
  category text NOT NULL,
  name text NOT NULL,
  provider text NOT NULL,
  region text NOT NULL DEFAULT '',
  field text NOT NULL DEFAULT '',
  summary text NOT NULL DEFAULT '',
  url text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  last_checked_at timestamptz,
  last_success_at timestamptz,
  last_status text NOT NULL DEFAULT 'never',
  last_message text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.sources TO anon, authenticated;
GRANT ALL ON public.sources TO service_role;
ALTER TABLE public.sources ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read sources" ON public.sources FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id text NOT NULL REFERENCES public.sources(id) ON DELETE CASCADE,
  dedupe_key text NOT NULL UNIQUE,
  category text NOT NULL,
  region text NOT NULL DEFAULT 'pakistan',
  title text NOT NULL,
  organization text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  location text NOT NULL DEFAULT '',
  field text NOT NULL DEFAULT '',
  education_required text NOT NULL DEFAULT '',
  experience_required text NOT NULL DEFAULT '',
  salary_text text NOT NULL DEFAULT '',
  deadline date,
  published_at date,
  source_url text NOT NULL,
  apply_url text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'active',
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  last_checked_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX listings_source_id_idx ON public.listings (source_id);
CREATE INDEX listings_status_deadline_idx ON public.listings (status, deadline, id);
GRANT SELECT ON public.listings TO anon, authenticated;
GRANT ALL ON public.listings TO service_role;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read listings" ON public.listings FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.partner_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization text NOT NULL,
  contact_name text NOT NULL,
  email text NOT NULL,
  organization_type text NOT NULL DEFAULT '',
  opportunity_type text NOT NULL DEFAULT '',
  website text NOT NULL DEFAULT '',
  message text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.partner_submissions TO service_role;
ALTER TABLE public.partner_submissions ENABLE ROW LEVEL SECURITY;

INSERT INTO public.sources (id, kind, category, name, provider, region, field, summary, url, sort_order) VALUES
 ('skillzdunya-pk','feed','job','Pakistan job ads','SkillzDunya public jobs feed','Pakistan','Jobs · internships','Open job ads in Pakistan, checked automatically.','https://skillzdunya.com/', 1),
 ('skillzdunya-intl','feed','job','Overseas job ads','SkillzDunya public jobs feed','Overseas / international','Jobs · internships','Open overseas job ads for applicants from Pakistan, checked automatically.','https://skillzdunya.com/', 2),
 ('hec-active','directory','scholarship','Active scholarships for Pakistani students','Higher Education Commission · Pakistan','Pakistan + overseas','Undergraduate · postgraduate · PhD','HEC publishes current national and overseas scholarship calls here, including official deadlines and application routes.','https://www.hec.gov.pk/english/services/students/HRD/Pages/Active-Scholarships.aspx', 10),
 ('hec-directory','directory','scholarship','HEC scholarships and grants directory','Higher Education Commission · Pakistan','Pakistan + international','National · international · need-based · fellowships','Browse HEC’s scholarship and grant programmes. Open each notice to confirm who can apply and whether applications are open.','https://www.hec.gov.pk/english/scholarshipsgrants/pages/default.aspx', 11),
 ('erasmus-mundus','directory','scholarship','Erasmus Mundus Joint Masters','European Union · international','International','Master’s · multiple disciplines','Explore the current programme catalogue. Participating programmes publish their own requirements, scholarships and deadlines.','https://erasmus-plus.ec.europa.eu/opportunities/individuals/students/erasmus-mundus-joint-masters', 12),
 ('nust-admissions','directory','admission','NUST admissions','National University of Sciences and Technology · Pakistan','Islamabad · Pakistan','Undergraduate · master’s · PhD','NUST updates its programme pages, entry routes, dates and application instructions on its official admissions site.','https://nust.edu.pk/admissions/', 20),
 ('lums-admissions','directory','admission','LUMS admissions','Lahore University of Management Sciences · Pakistan','Lahore · Pakistan','Undergraduate · graduate','View current programmes, application dates, financial aid information and application steps from LUMS.','https://admission.lums.edu.pk/', 21),
 ('pu-admissions','directory','admission','Punjab University admissions','University of the Punjab · Pakistan','Lahore · Pakistan','Undergraduate · postgraduate · PhD','Check the university’s latest admission notices and open its official application portal.','https://pu.edu.pk/home/admission', 22),
 ('daad-programmes','directory','admission','Study programmes in Germany','DAAD · international study','Germany · international applicants','Bachelor’s · master’s · PhD · short courses','DAAD’s programme finder lists current study options for international students, with filters for subject, degree and teaching language.','https://www2.daad.de/deutschland/studienangebote/international-programmes/en/', 23),
 ('njp-jobs','directory','job','Government jobs across Pakistan','National Jobs Portal · Government of Pakistan','Pakistan · federal and provincial','Public sector · all disciplines','Browse vacancies from verified government organisations. NJP shows current live jobs, eligibility and application instructions.','https://www.njp.gov.pk/index.php/jobs/live', 30),
 ('un-careers','directory','internship','United Nations jobs and internships','United Nations Careers · international','International','Jobs · internships · early-career','Search current UN openings by location and job family. Read the official notice for eligibility, dates and how to apply.','https://careers.un.org/', 40),
 ('njp-internships','directory','internship','Pakistan internships and early-career roles','National Jobs Portal · Government of Pakistan','Pakistan','Internships · entry-level · public service','Search the official government job board for current internship and entry-level announcements.','https://www.njp.gov.pk/index.php/jobs', 41);