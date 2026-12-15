export const SAMPLE_JOB_DESCRIPTION = `Senior Full-Stack Software Engineer (Java / Spring Boot / React)

We are seeking a Senior Full-Stack Engineer to architect and scale high-throughput talent intelligence services and intuitive enterprise dashboards.

Core Requirements:
- 5+ years of experience building production backend services in Java 21 and Spring Boot 3.x
- Strong proficiency in React 18, TypeScript/JavaScript, Tailwind CSS, and modern REST API design
- Hands-on experience with PostgreSQL, Redis caching, and event-driven messaging (Apache Kafka)
- Experience integrating LLM APIs (Google Gemini / Spring AI) and vector search or structured prompting
- Cloud-native deployment expertise using Docker, Kubernetes, AWS (ECS/EKS), and Terraform
- Commitment to automated testing (JUnit 5, Mockito, Vitest), observability (OpenTelemetry, Prometheus), and CI/CD pipelines`;

export const ROLE_PRESET_CHIPS = [
  {
    id: 'java-spring-sde',
    label: 'Java Spring Boot SDE',
    description: `Java Spring Boot Software Development Engineer (SDE II)

We are hiring a backend-focused SDE to build resilient, low-latency microservices and financial-grade REST APIs.

Core Requirements:
- 3+ years of production Java 17/21 and Spring Boot 3.x development experience
- Deep understanding of Spring Data JPA, PostgreSQL schema design, and query optimization
- Hands-on experience with Redis caching, Apache Kafka event streaming, and idempotent APIs
- Automated testing discipline with JUnit 5, Mockito, Testcontainers, and CI/CD (GitHub Actions)
- Containerized delivery with Docker and production observability (OpenTelemetry, Prometheus, Grafana)`,
  },
  {
    id: 'fullstack-react-java',
    label: 'Full-Stack React + Java',
    description: SAMPLE_JOB_DESCRIPTION,
  },
  {
    id: 'backend-cloud-engineer',
    label: 'Backend Cloud Engineer',
    description: `Backend Cloud & Platform Engineer

Seeking a Backend Cloud Engineer to architect multi-region distributed services, cloud infrastructure, and zero-downtime deployment pipelines.

Core Requirements:
- 4+ years building distributed backend systems in Java 21, Go, or Python
- Production AWS expertise (EKS, ECS, RDS, IAM, VPC networking, S3) and Terraform Infrastructure-as-Code
- Deep fluency with Docker, Kubernetes orchestration, Helm charts, and GitOps (ArgoCD)
- Experience with PostgreSQL, Redis, Kafka, rate-limiting, and API gateway architecture
- Strong reliability engineering mindset with OpenTelemetry, Prometheus, and SLO alerting`,
  },
];

export const DEMO_ANALYSIS_RESULT = {
  matchScore: 78,
  candidateName: 'Alex Rivera',
  executiveSummary:
    'Strong alignment across core Java 21, Spring Boot, React 18, and PostgreSQL full-stack engineering requirements. Candidate demonstrates production REST API delivery and Docker containerization, while key skill gaps remain in Kubernetes orchestration, Apache Kafka streaming, and Terraform infrastructure-as-code.',
  matchingSkills: [
    'Java 21',
    'Spring Boot 3',
    'React 18',
    'Tailwind CSS',
    'REST API Design',
    'PostgreSQL',
    'Docker',
    'JUnit 5',
    'CI/CD Pipelines',
  ],
  missingSkills: [
    'Apache Kafka',
    'Kubernetes',
    'Terraform',
    'Redis',
    'OpenTelemetry',
    'Spring AI / LLM Integration',
  ],
  bulletRewriteSuggestions: [
    'Architected high-throughput Java 21 & Spring Boot 3 REST microservices backed by PostgreSQL and Redis caching, reducing p95 API latency by 38% across 120K+ daily active requests.',
    'Engineered responsive React 18 and Tailwind CSS analytics dashboards integrated with structured LLM evaluation pipelines, cutting manual recruiter screening time by 52%.',
    'Containerized multi-service workloads with Docker and automated Kubernetes deployments via GitHub Actions and Terraform modules, achieving 99.95% release reliability.',
    'Instrumented distributed tracing with OpenTelemetry and Prometheus alongside JUnit 5 integration suites, raising production incident detection speed by 3x.',
  ],
  tailoredSummary:
    'Senior Full-Stack Software Engineer with deep production expertise in Java 21, Spring Boot 3, React 18, PostgreSQL, and Dockerized CI/CD delivery. Proven track record architecting scalable REST APIs and high-clarity enterprise dashboards, actively expanding into Kubernetes orchestration and Apache Kafka event streaming.',
  careerSuggestions: [
    {
      roleTitle: 'Senior Full-Stack Java & React Engineer',
      fitPercentage: 84,
      reasoning:
        'Directly matches verified production depth across Java 21, Spring Boot 3, React 18, Tailwind CSS, and PostgreSQL full-stack delivery.',
      nextSkillsToLearn: ['Apache Kafka', 'Kubernetes', 'Redis', 'Terraform'],
    },
    {
      roleTitle: 'Backend Java Microservices Engineer',
      fitPercentage: 81,
      reasoning:
        'Strong REST API design, JUnit 5 testing discipline, Docker containerization, and relational database modeling map cleanly to backend platform teams.',
      nextSkillsToLearn: ['Apache Kafka', 'OpenTelemetry', 'Spring AI', 'gRPC'],
    },
    {
      roleTitle: 'AI Application & Platform Engineer',
      fitPercentage: 74,
      reasoning:
        'Full-stack Java + React foundation positions the candidate well to build structured LLM pipelines and evaluation workflows.',
      nextSkillsToLearn: ['Spring AI / Gemini', 'pgvector', 'Kubernetes', 'Prometheus'],
    },
  ],
};

export const JD_TEMPLATES = [
  {
    id: 'fullstack-java-react',
    title: 'Full-Stack React + Java',
    department: 'Core Platform Engineering',
    level: 'Senior · L5',
    tags: ['Java 21', 'Spring Boot 3', 'React 18', 'Kafka', 'Kubernetes'],
    description: SAMPLE_JOB_DESCRIPTION,
  },
  {
    id: 'java-spring-sde',
    title: 'Java Spring Boot SDE',
    department: 'Core Backend Services',
    level: 'SDE II · Backend',
    tags: ['Java 21', 'Spring Boot 3', 'PostgreSQL', 'Kafka', 'JUnit 5'],
    description: ROLE_PRESET_CHIPS[0].description,
  },
  {
    id: 'backend-cloud-engineer',
    title: 'Backend Cloud Engineer',
    department: 'Infrastructure & Reliability',
    level: 'Senior · Cloud',
    tags: ['AWS EKS', 'Kubernetes', 'Terraform', 'Docker', 'OpenTelemetry'],
    description: ROLE_PRESET_CHIPS[2].description,
  },
];

export const SAMPLE_PIPELINE_RECORDS = [
  {
    id: 'sample-alex-rivera',
    createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    fileName: 'Alex_Rivera_Resume.pdf',
    jobTitle: 'Senior Full-Stack Software Engineer',
    jobDescription: SAMPLE_JOB_DESCRIPTION,
    isDemo: true,
    shortlisted: true,
    analysis: DEMO_ANALYSIS_RESULT,
  },
  {
    id: 'sample-priya-nair',
    createdAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
    fileName: 'Priya_Nair_Staff_Backend.pdf',
    jobTitle: 'Senior Full-Stack Software Engineer',
    jobDescription: SAMPLE_JOB_DESCRIPTION,
    isDemo: true,
    shortlisted: true,
    analysis: {
      matchScore: 89,
      candidateName: 'Priya Nair',
      executiveSummary:
        'Exceptional fit across Java 21, Spring Boot 3, Apache Kafka, Kubernetes, and PostgreSQL production systems. Demonstrates clear architectural ownership and observability depth; only minor gap is limited direct exposure to Tailwind CSS and Spring AI.',
      matchingSkills: [
        'Java 21',
        'Spring Boot 3',
        'React 18',
        'PostgreSQL',
        'Redis',
        'Apache Kafka',
        'Docker',
        'Kubernetes',
        'Terraform',
        'OpenTelemetry',
        'JUnit 5',
      ],
      missingSkills: ['Tailwind CSS', 'Spring AI / LLM Integration'],
      bulletRewriteSuggestions: [
        'Integrated Spring AI structured Gemini evaluation pipelines into existing Java 21 microservices to automate technical screening across 40K+ monthly submissions.',
        'Delivered reusable React 18 and Tailwind CSS internal operations views backed by Kafka event streams, reducing triage latency by 44%.',
        'Standardized multi-cluster AWS EKS Terraform modules and OpenTelemetry tracing, cutting p99 checkout latency from 410ms to 165ms.',
      ],
      tailoredSummary:
        'Staff-level Backend & Distributed Systems Engineer specializing in Java 21, Spring Boot 3, Apache Kafka, Kubernetes, and AWS EKS infrastructure with deep OpenTelemetry observability expertise.',
      careerSuggestions: [
        {
          roleTitle: 'Staff Distributed Systems Engineer',
          fitPercentage: 92,
          reasoning:
            'Demonstrated production mastery across Java 21, Spring Boot 3, Kafka event streaming, Kubernetes, and Terraform.',
          nextSkillsToLearn: ['Spring AI', 'Multi-Region Active-Active', 'eBPF Observability'],
        },
        {
          roleTitle: 'Principal Cloud Platform Architect',
          fitPercentage: 87,
          reasoning:
            'Extensive Kubernetes, Terraform, and OpenTelemetry instrumentation capabilities align with enterprise platform architecture.',
          nextSkillsToLearn: ['FinOps Automation', 'Service Mesh (Istio)', 'Tailwind CSS'],
        },
        {
          roleTitle: 'Senior Full-Stack Platform Lead',
          fitPercentage: 85,
          reasoning:
            'Combines deep backend infrastructure leadership with React 18 frontend delivery.',
          nextSkillsToLearn: ['Tailwind CSS', 'Design Systems', 'Spring AI'],
        },
      ],
    },
  },
  {
    id: 'sample-marcus-chen',
    createdAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    fileName: 'Marcus_Chen_Junior_Dev.pdf',
    jobTitle: 'Senior Full-Stack Software Engineer',
    jobDescription: SAMPLE_JOB_DESCRIPTION,
    isDemo: true,
    shortlisted: false,
    analysis: {
      matchScore: 46,
      candidateName: 'Marcus Chen',
      executiveSummary:
        'Foundational frontend experience with React and REST API integration, but lacks senior-level Java 21, Spring Boot, distributed messaging, and cloud orchestration credentials required for this role.',
      matchingSkills: ['React 18', 'REST API Design', 'Docker', 'CI/CD Pipelines'],
      missingSkills: [
        'Java 21',
        'Spring Boot 3',
        'PostgreSQL',
        'Redis',
        'Apache Kafka',
        'Kubernetes',
        'Terraform',
        'OpenTelemetry',
      ],
      bulletRewriteSuggestions: [
        'Built responsive React 18 customer portal features consuming Spring Boot REST APIs, improving core web vitals LCP by [X%] across 15K monthly users.',
        'Containerized frontend and Node/Java test environments using Docker and GitHub Actions CI/CD, cutting PR verification cycles from 18m to 6m.',
        'Collaborated on PostgreSQL query optimization and Redis session caching initiatives to support [N] concurrent requests with zero downtime.',
      ],
      tailoredSummary:
        'Frontend-focused Software Engineer experienced with React 18, REST API integration, Docker, and GitHub Actions CI/CD workflows, focused on delivering responsive user experiences.',
      careerSuggestions: [
        {
          roleTitle: 'Frontend React Product Engineer',
          fitPercentage: 76,
          reasoning:
            'Strongest verified alignment in React 18, REST API consumption, and containerized CI/CD delivery.',
          nextSkillsToLearn: ['TypeScript', 'Vitest / Playwright', 'Tailwind CSS', 'Web Performance'],
        },
        {
          roleTitle: 'Junior Full-Stack Engineer',
          fitPercentage: 62,
          reasoning:
            'Solid frontend and Docker baseline ready to expand into backend API and relational database ownership.',
          nextSkillsToLearn: ['Java 21', 'Spring Boot 3', 'PostgreSQL', 'Redis'],
        },
        {
          roleTitle: 'Developer Experience / CI Engineer',
          fitPercentage: 58,
          reasoning:
            'Hands-on Docker and CI/CD pipeline exposure provides a foundation for build and release engineering.',
          nextSkillsToLearn: ['GitHub Actions Advanced', 'Terraform', 'Kubernetes'],
        },
      ],
    },
  },
];

/**
 * Generates a lightweight, valid, text-extractable PDF File in memory for instant Demo Mode
 * or live backend smoke testing.
 */
export function createSampleResumeFile() {
  const lines = [
    'Alex Rivera - Senior Full-Stack Software Engineer',
    'Skills: Java 21, Spring Boot 3, React 18, Tailwind CSS, PostgreSQL, Docker, JUnit 5, GitHub Actions.',
    'Experience: Built REST APIs in Spring Boot and modern React dashboards for enterprise SaaS workflows.',
  ];

  const streamContent = [
    'BT',
    '/F1 12 Tf',
    '50 740 Td',
    `(${escapePdfText(lines[0])}) Tj`,
    '0 -22 Td',
    `(${escapePdfText(lines[1])}) Tj`,
    '0 -22 Td',
    `(${escapePdfText(lines[2])}) Tj`,
    'ET',
  ].join('\n');

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return new File([pdf], 'Alex_Rivera_Resume_Sample.pdf', { type: 'application/pdf' });
}

function escapePdfText(text) {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}
