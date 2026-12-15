import { useEffect, useState } from 'react';
import {
  Briefcase,
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  FolderGit2,
  GraduationCap,
  Loader2,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  User,
  Wand2,
  Wrench,
  X,
} from 'lucide-react';
import { enhanceResumeSection } from '../services/api';

const BUILDER_STORAGE_KEY = 'kryteria_resume_builder_draft_v1';

const DEFAULT_RESUME = {
  personal: {
    fullName: 'Alex Rivera',
    targetRole: 'Senior Full-Stack Software Engineer',
    email: 'alex.rivera@example.com',
    phone: '+1 (415) 555-0192',
    location: 'San Francisco, CA',
    links: 'linkedin.com/in/alexrivera · github.com/alexrivera',
  },
  summary:
    'Senior Full-Stack Software Engineer with 5+ years of experience architecting high-throughput Java 21 / Spring Boot 3 microservices and responsive React 18 enterprise dashboards backed by PostgreSQL and Dockerized CI/CD pipelines.',
  skills: [
    'Java 21',
    'Spring Boot 3',
    'React 18',
    'TypeScript',
    'Tailwind CSS',
    'PostgreSQL',
    'Docker',
    'JUnit 5',
    'REST API Design',
  ],
  experience: [
    {
      id: 'exp-1',
      role: 'Senior Software Engineer',
      company: 'Veridian Cloud Systems',
      location: 'San Francisco, CA',
      period: '2022 – Present',
      bullets:
        '• Architected Java 21 & Spring Boot 3 microservices backed by PostgreSQL, reducing p95 API latency by 38% across 120K+ daily active requests.\n• Built responsive React 18 analytics dashboards with Tailwind CSS, cutting manual recruiter triage time by 52%.',
    },
    {
      id: 'exp-2',
      role: 'Software Engineer',
      company: 'Northstar FinTech',
      location: 'Austin, TX',
      period: '2020 – 2022',
      bullets:
        '• Delivered RESTful payment reconciliation APIs with JUnit 5 integration suites, achieving 99.95% release reliability.\n• Containerized core backend workloads using Docker and GitHub Actions CI/CD, reducing deployment lead time by 45%.',
    },
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'Kryteria ATS Intelligence Pipeline',
      tech: 'Java 21, Spring Boot, Gemini AI, React',
      link: 'github.com/alexrivera/kryteria',
      bullets:
        '• Built a PDFBox + Spring AI evaluation engine comparing candidate resumes against role benchmarks in under 2.5 seconds.',
    },
  ],
  education: [
    {
      id: 'edu-1',
      degree: 'B.S. in Computer Science',
      institution: 'University of California, Davis',
      period: '2016 – 2020',
      details: 'Distributed Systems & Software Engineering Focus',
    },
  ],
};

function loadInitialDraft() {
  try {
    const raw = localStorage.getItem(BUILDER_STORAGE_KEY);
    if (!raw) return DEFAULT_RESUME;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return DEFAULT_RESUME;
    return {
      ...DEFAULT_RESUME,
      ...parsed,
      personal: { ...DEFAULT_RESUME.personal, ...(parsed.personal || {}) },
    };
  } catch {
    return DEFAULT_RESUME;
  }
}

function parseBulletLines(text) {
  if (!text) return [];
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^[•\-*]\s*/, '').trim())
    .filter(Boolean);
}

function SectionAccordion({ title, icon: Icon, isOpen, onToggle, badge, children }) {
  return (
    <div className="bento-subcard overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-zinc-100/80 dark:hover:bg-white/[0.03]"
      >
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-indigo-500/20 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <Icon className="h-3.5 w-3.5" />
          </span>
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-800 dark:text-zinc-100">
            {title}
          </span>
          {badge !== undefined && badge !== null && (
            <span className="rounded-full border border-zinc-200/80 bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-zinc-600 dark:border-white/[0.08] dark:bg-zinc-900 dark:text-zinc-300">
              {badge}
            </span>
          )}
        </div>
        {isOpen ? (
          <ChevronUp className="h-4 w-4 text-zinc-400" />
        ) : (
          <ChevronDown className="h-4 w-4 text-zinc-400" />
        )}
      </button>
      {isOpen && (
        <div className="border-t border-zinc-200/70 p-4 dark:border-white/[0.06]">{children}</div>
      )}
    </div>
  );
}

export default function ResumeBuilder({
  analysisResult,
  latestRecord,
  targetRoleHint = '',
  isOfflineDemo = false,
}) {
  const [resume, setResume] = useState(loadInitialDraft);
  const [openSections, setOpenSections] = useState({
    personal: true,
    summary: true,
    skills: true,
    experience: true,
    projects: false,
    education: false,
  });
  const [skillInput, setSkillInput] = useState('');
  const [importedBanner, setImportedBanner] = useState(false);
  const [polishingKey, setPolishingKey] = useState(null);
  const [polishError, setPolishError] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(BUILDER_STORAGE_KEY, JSON.stringify(resume));
    } catch {
      // Ignore storage quota issues
    }
  }, [resume]);

  useEffect(() => {
    if (targetRoleHint && targetRoleHint.trim()) {
      setResume((prev) => ({
        ...prev,
        personal: { ...prev.personal, targetRole: targetRoleHint.trim() },
      }));
    }
  }, [targetRoleHint]);

  const toggleSection = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const sourceAnalysis = analysisResult || latestRecord?.analysis || null;

  const handleImportFromLastScan = () => {
    if (!sourceAnalysis) return;
    setPolishError('');

    const matched = sourceAnalysis.matchingSkills || [];
    const bullets = sourceAnalysis.bulletRewriteSuggestions || [];
    const formattedBullets = bullets.map((b) => `• ${b}`).join('\n');
    const inferredRole =
      targetRoleHint ||
      latestRecord?.jobTitle ||
      sourceAnalysis.careerSuggestions?.[0]?.roleTitle ||
      resume.personal.targetRole;

    setResume((prev) => ({
      ...prev,
      personal: {
        ...prev.personal,
        fullName: sourceAnalysis.candidateName || prev.personal.fullName,
        targetRole: inferredRole || prev.personal.targetRole,
      },
      summary: sourceAnalysis.tailoredSummary || sourceAnalysis.executiveSummary || prev.summary,
      skills: matched.length > 0 ? [...new Set(matched)] : prev.skills,
      experience:
        prev.experience.length > 0 && formattedBullets
          ? [
              { ...prev.experience[0], bullets: formattedBullets },
              ...prev.experience.slice(1),
            ]
          : prev.experience,
    }));

    setImportedBanner(true);
    setTimeout(() => setImportedBanner(false), 2600);
  };

  const handleResetDraft = () => {
    setPolishError('');
    setResume(DEFAULT_RESUME);
  };

  const handleAddSkill = () => {
    const tokens = skillInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (tokens.length === 0) return;

    setResume((prev) => ({
      ...prev,
      skills: [...new Set([...prev.skills, ...tokens])],
    }));
    setSkillInput('');
  };

  const handleRemoveSkill = (skillToRemove) => {
    setResume((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }));
  };

  const runAiPolish = async (key, sectionType, rawText, onApply) => {
    if (!rawText || !rawText.trim()) {
      setPolishError('Enter rough notes first before running AI Polish.');
      return;
    }
    setPolishError('');
    setPolishingKey(key);

    try {
      if (isOfflineDemo) {
        await new Promise((r) => setTimeout(r, 600));
        const role = resume.personal.targetRole || 'Software Engineer';
        if (sectionType === 'summary') {
          onApply(
            `${role} experienced in ${resume.skills.slice(0, 4).join(', ') || 'modern full-stack systems'}, delivering resilient architecture, measurable latency improvements, and production-grade engineering quality.`
          );
        } else {
          const lines = parseBulletLines(rawText);
          const polished = lines
            .map((line) => {
              const clean = line.charAt(0).toUpperCase() + line.slice(1);
              return `• Spearheaded ${clean.replace(/\.$/, '')}, improving system throughput and delivery reliability by [X%] for ${role} initiatives.`;
            })
            .join('\n');
          onApply(polished || rawText);
        }
        return;
      }

      const data = await enhanceResumeSection({
        sectionType,
        rawText,
        targetRole: resume.personal.targetRole,
      });
      if (data?.enhancedText) {
        onApply(data.enhancedText);
      }
    } catch (err) {
      setPolishError(err.message || 'Unable to polish section right now.');
    } finally {
      setPolishingKey(null);
    }
  };

  const updateExperience = (id, field, value) => {
    setResume((prev) => ({
      ...prev,
      experience: prev.experience.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }));
  };

  const updateProject = (id, field, value) => {
    setResume((prev) => ({
      ...prev,
      projects: prev.projects.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }));
  };

  const updateEducation = (id, field, value) => {
    setResume((prev) => ({
      ...prev,
      education: prev.education.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }));
  };

  const inputClass =
    'w-full rounded-xl border border-zinc-200/90 bg-white px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 dark:border-white/[0.08] dark:bg-zinc-900/90 dark:text-zinc-100 dark:placeholder:text-zinc-500';

  return (
    <section className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
      {/* Left Panel — Structured Resume Editor */}
      <div className="no-print space-y-4 xl:col-span-5">
        <div className="bento-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                Interactive ATS Resume Builder
              </span>
              <h1 className="mt-0.5 text-base font-bold tracking-tight text-zinc-900 dark:text-white">
                Structured Resume Composer
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {sourceAnalysis && (
                <button
                  type="button"
                  onClick={handleImportFromLastScan}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    importedBanner
                      ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                      : 'border-indigo-500/25 bg-indigo-500/10 text-indigo-600 hover:bg-indigo-500/15 dark:text-indigo-300'
                  }`}
                >
                  {importedBanner ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Imported!</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>One-Click Import from Last Scan</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={handleResetDraft}
                title="Reset to default template"
                aria-label="Reset draft"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200/80 bg-zinc-50 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-zinc-400 dark:hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {polishError && (
            <div className="mt-3 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-700 dark:text-rose-300">
              {polishError}
            </div>
          )}

          <div className="mt-4 space-y-3">
            {/* 1. Personal Info */}
            <SectionAccordion
              title="Personal Info"
              icon={User}
              isOpen={openSections.personal}
              onToggle={() => toggleSection('personal')}
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono text-[10px] font-semibold uppercase text-zinc-500 dark:text-zinc-400">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={resume.personal.fullName}
                    onChange={(e) =>
                      setResume((p) => ({
                        ...p,
                        personal: { ...p.personal, fullName: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] font-semibold uppercase text-zinc-500 dark:text-zinc-400">
                    Target Role Title
                  </label>
                  <input
                    type="text"
                    value={resume.personal.targetRole}
                    onChange={(e) =>
                      setResume((p) => ({
                        ...p,
                        personal: { ...p.personal, targetRole: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] font-semibold uppercase text-zinc-500 dark:text-zinc-400">
                    Email
                  </label>
                  <input
                    type="email"
                    value={resume.personal.email}
                    onChange={(e) =>
                      setResume((p) => ({
                        ...p,
                        personal: { ...p.personal, email: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] font-semibold uppercase text-zinc-500 dark:text-zinc-400">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={resume.personal.phone}
                    onChange={(e) =>
                      setResume((p) => ({
                        ...p,
                        personal: { ...p.personal, phone: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] font-semibold uppercase text-zinc-500 dark:text-zinc-400">
                    Location
                  </label>
                  <input
                    type="text"
                    value={resume.personal.location}
                    onChange={(e) =>
                      setResume((p) => ({
                        ...p,
                        personal: { ...p.personal, location: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] font-semibold uppercase text-zinc-500 dark:text-zinc-400">
                    Links (LinkedIn / GitHub)
                  </label>
                  <input
                    type="text"
                    value={resume.personal.links}
                    onChange={(e) =>
                      setResume((p) => ({
                        ...p,
                        personal: { ...p.personal, links: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </SectionAccordion>

            {/* 2. Professional Summary */}
            <SectionAccordion
              title="Professional Summary"
              icon={Sparkles}
              isOpen={openSections.summary}
              onToggle={() => toggleSection('summary')}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Tailored 2–3 sentence ATS headline
                  </span>
                  <button
                    type="button"
                    disabled={polishingKey === 'summary'}
                    onClick={() =>
                      runAiPolish('summary', 'summary', resume.summary, (text) =>
                        setResume((p) => ({ ...p, summary: text }))
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/25 bg-violet-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-violet-700 transition hover:bg-violet-500/15 disabled:opacity-50 dark:text-violet-300"
                  >
                    {polishingKey === 'summary' ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Wand2 className="h-3 w-3" />
                    )}
                    <span>AI Polish</span>
                  </button>
                </div>
                <textarea
                  rows={4}
                  value={resume.summary}
                  onChange={(e) => setResume((p) => ({ ...p, summary: e.target.value }))}
                  className={inputClass}
                />
              </div>
            </SectionAccordion>

            {/* 3. Technical Skills */}
            <SectionAccordion
              title="Technical Skills"
              icon={Wrench}
              badge={resume.skills.length}
              isOpen={openSections.skills}
              onToggle={() => toggleSection('skills')}
            >
              <div className="space-y-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSkill();
                      }
                    }}
                    placeholder="Add skills (comma-separated, e.g. Kafka, Kubernetes)..."
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={handleAddSkill}
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {resume.skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200/80 bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-zinc-700 dark:border-white/[0.08] dark:bg-zinc-900 dark:text-zinc-200"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        aria-label={`Remove ${skill}`}
                        className="text-zinc-400 hover:text-rose-500"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </SectionAccordion>

            {/* 4. Experience */}
            <SectionAccordion
              title="Experience"
              icon={Briefcase}
              badge={resume.experience.length}
              isOpen={openSections.experience}
              onToggle={() => toggleSection('experience')}
            >
              <div className="space-y-4">
                {resume.experience.map((exp, idx) => (
                  <div
                    key={exp.id}
                    className="space-y-2.5 rounded-xl border border-zinc-200/70 bg-white/70 p-3 dark:border-white/[0.06] dark:bg-zinc-900/50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
                        Role #{idx + 1}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={polishingKey === exp.id}
                          onClick={() =>
                            runAiPolish(exp.id, 'experience', exp.bullets, (text) =>
                              updateExperience(exp.id, 'bullets', text)
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-violet-500/25 bg-violet-500/10 px-2 py-1 font-mono text-[10px] font-semibold text-violet-700 transition hover:bg-violet-500/15 disabled:opacity-50 dark:text-violet-300"
                        >
                          {polishingKey === exp.id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Wand2 className="h-3 w-3" />
                          )}
                          <span>AI Polish</span>
                        </button>
                        {resume.experience.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setResume((p) => ({
                                ...p,
                                experience: p.experience.filter((item) => item.id !== exp.id),
                              }))
                            }
                            aria-label="Delete experience"
                            className="rounded-lg p-1 text-zinc-400 hover:bg-rose-500/10 hover:text-rose-500"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        placeholder="Role Title"
                        value={exp.role}
                        onChange={(e) => updateExperience(exp.id, 'role', e.target.value)}
                        className={inputClass}
                      />
                      <input
                        type="text"
                        placeholder="Company"
                        value={exp.company}
                        onChange={(e) => updateExperience(exp.id, 'company', e.target.value)}
                        className={inputClass}
                      />
                      <input
                        type="text"
                        placeholder="Location"
                        value={exp.location}
                        onChange={(e) => updateExperience(exp.id, 'location', e.target.value)}
                        className={inputClass}
                      />
                      <input
                        type="text"
                        placeholder="Period (e.g. 2022 – Present)"
                        value={exp.period}
                        onChange={(e) => updateExperience(exp.id, 'period', e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <textarea
                      rows={4}
                      placeholder="One bullet per line..."
                      value={exp.bullets}
                      onChange={(e) => updateExperience(exp.id, 'bullets', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() =>
                    setResume((p) => ({
                      ...p,
                      experience: [
                        ...p.experience,
                        {
                          id: `exp-${Date.now()}`,
                          role: '',
                          company: '',
                          location: '',
                          period: '',
                          bullets: '',
                        },
                      ],
                    }))
                  }
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-zinc-300 py-2 text-xs font-semibold text-zinc-600 transition hover:border-indigo-400 hover:text-indigo-600 dark:border-white/[0.14] dark:text-zinc-300 dark:hover:border-indigo-400/50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Experience Entry</span>
                </button>
              </div>
            </SectionAccordion>

            {/* 5. Projects */}
            <SectionAccordion
              title="Projects"
              icon={FolderGit2}
              badge={resume.projects.length}
              isOpen={openSections.projects}
              onToggle={() => toggleSection('projects')}
            >
              <div className="space-y-4">
                {resume.projects.map((proj, idx) => (
                  <div
                    key={proj.id}
                    className="space-y-2.5 rounded-xl border border-zinc-200/70 bg-white/70 p-3 dark:border-white/[0.06] dark:bg-zinc-900/50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
                        Project #{idx + 1}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={polishingKey === proj.id}
                          onClick={() =>
                            runAiPolish(proj.id, 'projects', proj.bullets, (text) =>
                              updateProject(proj.id, 'bullets', text)
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-violet-500/25 bg-violet-500/10 px-2 py-1 font-mono text-[10px] font-semibold text-violet-700 transition hover:bg-violet-500/15 disabled:opacity-50 dark:text-violet-300"
                        >
                          {polishingKey === proj.id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Wand2 className="h-3 w-3" />
                          )}
                          <span>AI Polish</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setResume((p) => ({
                              ...p,
                              projects: p.projects.filter((item) => item.id !== proj.id),
                            }))
                          }
                          aria-label="Delete project"
                          className="rounded-lg p-1 text-zinc-400 hover:bg-rose-500/10 hover:text-rose-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        placeholder="Project Name"
                        value={proj.name}
                        onChange={(e) => updateProject(proj.id, 'name', e.target.value)}
                        className={inputClass}
                      />
                      <input
                        type="text"
                        placeholder="Tech Stack"
                        value={proj.tech}
                        onChange={(e) => updateProject(proj.id, 'tech', e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Repository / Live Link"
                      value={proj.link}
                      onChange={(e) => updateProject(proj.id, 'link', e.target.value)}
                      className={inputClass}
                    />
                    <textarea
                      rows={3}
                      placeholder="Impact bullets..."
                      value={proj.bullets}
                      onChange={(e) => updateProject(proj.id, 'bullets', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() =>
                    setResume((p) => ({
                      ...p,
                      projects: [
                        ...p.projects,
                        {
                          id: `proj-${Date.now()}`,
                          name: '',
                          tech: '',
                          link: '',
                          bullets: '',
                        },
                      ],
                    }))
                  }
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-zinc-300 py-2 text-xs font-semibold text-zinc-600 transition hover:border-indigo-400 hover:text-indigo-600 dark:border-white/[0.14] dark:text-zinc-300 dark:hover:border-indigo-400/50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Project</span>
                </button>
              </div>
            </SectionAccordion>

            {/* 6. Education */}
            <SectionAccordion
              title="Education"
              icon={GraduationCap}
              badge={resume.education.length}
              isOpen={openSections.education}
              onToggle={() => toggleSection('education')}
            >
              <div className="space-y-3">
                {resume.education.map((edu) => (
                  <div
                    key={edu.id}
                    className="space-y-2 rounded-xl border border-zinc-200/70 bg-white/70 p-3 dark:border-white/[0.06] dark:bg-zinc-900/50"
                  >
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        placeholder="Degree"
                        value={edu.degree}
                        onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)}
                        className={inputClass}
                      />
                      <input
                        type="text"
                        placeholder="Institution"
                        value={edu.institution}
                        onChange={(e) => updateEducation(edu.id, 'institution', e.target.value)}
                        className={inputClass}
                      />
                      <input
                        type="text"
                        placeholder="Period (e.g. 2016 – 2020)"
                        value={edu.period}
                        onChange={(e) => updateEducation(edu.id, 'period', e.target.value)}
                        className={inputClass}
                      />
                      <input
                        type="text"
                        placeholder="Honors / Focus"
                        value={edu.details}
                        onChange={(e) => updateEducation(edu.id, 'details', e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() =>
                    setResume((p) => ({
                      ...p,
                      education: [
                        ...p.education,
                        {
                          id: `edu-${Date.now()}`,
                          degree: '',
                          institution: '',
                          period: '',
                          details: '',
                        },
                      ],
                    }))
                  }
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-zinc-300 py-2 text-xs font-semibold text-zinc-600 transition hover:border-indigo-400 hover:text-indigo-600 dark:border-white/[0.14] dark:text-zinc-300 dark:hover:border-indigo-400/50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Education</span>
                </button>
              </div>
            </SectionAccordion>
          </div>
        </div>
      </div>

      {/* Right Panel — Live ATS Resume Preview */}
      <div className="space-y-4 xl:col-span-7">
        {/* Preview Action Header */}
        <div className="no-print bento-card flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            <div>
              <p className="text-xs font-bold text-zinc-900 dark:text-white">
                Live ATS Paper Preview
              </p>
              <p className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                Single-column recruiter-approved format · Print-ready
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="cta-shimmer inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-95"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download PDF</span>
          </button>
        </div>

        {/* Always-Crisp Black-on-White ATS Paper Sheet */}
        <article
          id="resume-print-sheet"
          className="mx-auto w-full rounded-2xl border border-zinc-200/90 bg-white p-7 text-zinc-950 shadow-editorial-lg dark:border-white/[0.12] sm:p-10"
        >
          {/* Header Block */}
          <div className="border-b-2 border-zinc-900 pb-3.5">
            <h2 className="text-2xl font-extrabold tracking-tight text-zinc-950">
              {resume.personal.fullName || 'Your Name'}
            </h2>
            {resume.personal.targetRole && (
              <p className="mt-0.5 text-sm font-semibold text-indigo-700">
                {resume.personal.targetRole}
              </p>
            )}
            <p className="mt-1.5 text-[11.5px] font-medium text-zinc-600">
              {[
                resume.personal.email,
                resume.personal.phone,
                resume.personal.location,
                resume.personal.links,
              ]
                .filter(Boolean)
                .join('  |  ')}
            </p>
          </div>

          {/* Summary */}
          {resume.summary && (
            <section className="mt-4">
              <h3 className="border-b border-zinc-200 pb-1 text-[11px] font-bold uppercase tracking-widest text-zinc-800">
                Professional Summary
              </h3>
              <p className="mt-2 text-[12.5px] leading-relaxed text-zinc-800">{resume.summary}</p>
            </section>
          )}

          {/* Technical Skills */}
          {resume.skills.length > 0 && (
            <section className="mt-4">
              <h3 className="border-b border-zinc-200 pb-1 text-[11px] font-bold uppercase tracking-widest text-zinc-800">
                Technical Skills
              </h3>
              <p className="mt-2 text-[12.5px] leading-relaxed text-zinc-800">
                <span className="font-semibold text-zinc-950">Core Stack: </span>
                {resume.skills.join(' · ')}
              </p>
            </section>
          )}

          {/* Experience */}
          {resume.experience.some((e) => e.role || e.company || e.bullets) && (
            <section className="mt-4">
              <h3 className="border-b border-zinc-200 pb-1 text-[11px] font-bold uppercase tracking-widest text-zinc-800">
                Experience
              </h3>
              <div className="mt-2.5 space-y-3.5">
                {resume.experience.map((exp) => {
                  const bullets = parseBulletLines(exp.bullets);
                  if (!exp.role && !exp.company && bullets.length === 0) return null;
                  return (
                    <div key={exp.id}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-[13px] font-bold text-zinc-950">
                          {exp.role || 'Role'}
                          {exp.company ? (
                            <span className="font-semibold text-zinc-700"> — {exp.company}</span>
                          ) : null}
                        </p>
                        <p className="text-[11px] font-medium text-zinc-600">
                          {[exp.location, exp.period].filter(Boolean).join(' · ')}
                        </p>
                      </div>
                      {bullets.length > 0 && (
                        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[12px] leading-relaxed text-zinc-800">
                          {bullets.map((line, i) => (
                            <li key={i}>{line}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Projects */}
          {resume.projects.some((p) => p.name || p.bullets) && (
            <section className="mt-4">
              <h3 className="border-b border-zinc-200 pb-1 text-[11px] font-bold uppercase tracking-widest text-zinc-800">
                Selected Projects
              </h3>
              <div className="mt-2.5 space-y-3">
                {resume.projects.map((proj) => {
                  const bullets = parseBulletLines(proj.bullets);
                  if (!proj.name && bullets.length === 0) return null;
                  return (
                    <div key={proj.id}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-[13px] font-bold text-zinc-950">
                          {proj.name || 'Project'}
                          {proj.tech ? (
                            <span className="font-normal text-zinc-600"> ({proj.tech})</span>
                          ) : null}
                        </p>
                        {proj.link && (
                          <span className="text-[11px] font-medium text-zinc-600">{proj.link}</span>
                        )}
                      </div>
                      {bullets.length > 0 && (
                        <ul className="mt-1 list-disc space-y-1 pl-4 text-[12px] leading-relaxed text-zinc-800">
                          {bullets.map((line, i) => (
                            <li key={i}>{line}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Education */}
          {resume.education.some((e) => e.degree || e.institution) && (
            <section className="mt-4">
              <h3 className="border-b border-zinc-200 pb-1 text-[11px] font-bold uppercase tracking-widest text-zinc-800">
                Education
              </h3>
              <div className="mt-2 space-y-2">
                {resume.education.map((edu) => (
                  <div
                    key={edu.id}
                    className="flex flex-wrap items-baseline justify-between gap-2 text-[12.5px]"
                  >
                    <div>
                      <span className="font-bold text-zinc-950">{edu.degree}</span>
                      {edu.institution && (
                        <span className="text-zinc-700"> — {edu.institution}</span>
                      )}
                      {edu.details && (
                        <span className="text-zinc-600"> ({edu.details})</span>
                      )}
                    </div>
                    {edu.period && (
                      <span className="text-[11px] font-medium text-zinc-600">{edu.period}</span>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </article>
      </div>
    </section>
  );
}
