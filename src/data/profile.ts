// Single source of truth for the portfolio and the printable resume (/resume.html).
// Mirrors the CV: every claim here should be defensible in an interview; no invented metrics.

export const profile = {
  name: "Adeola Daniel-Oriazowan",
  firstName: "Adeola",
  lastName: "Daniel-Oriazowan",
  title: "Senior DevOps & Platform Engineer",
  headline: "Senior DevOps Engineer | Platform Engineer | Site Reliability Engineer (SRE)",
  tagline: "I build, automate, secure and operate the cloud platforms that production depends on.",
  location: "Lagos, Nigeria",
  timezone: "Africa/Lagos",
  availability: "Open to remote & relocation",
  email: "adeifeib@gmail.com",
  phone: "+234 816 080 6303",
  linkedin: "https://www.linkedin.com/in/adeoladaniel-oriazowan/",
  github: "https://github.com/Ayanfe5",
  portfolio: "https://adeola-do.vercel.app",
  resumePdf: "/Adeola_Daniel-Oriazowan-RESUME.pdf",
  // The CV's professional summary, split into paragraphs for the site; the resume joins them back up.
  summary: [
    "Senior DevOps and Platform Engineer with 6+ years of experience designing, automating and operating cloud infrastructure and production platforms on AWS, GCP and Azure. Deep hands-on expertise in Kubernetes (EKS, GKE, AKS), Terraform, GitOps (Argo CD), CI/CD, observability, cloud networking and security.",
    "Currently leads platform engineering for a regulated fintech group spanning 30+ subsidiaries, owning production infrastructure and developer-facing platform operations.",
    "Proven record of improving deployment reliability, standardising environments through Infrastructure as Code, and driving root-cause analysis and incident response for distributed systems.",
  ],
  education: [
    { degree: "B.Sc. Chemistry", institution: "University of Ilorin", period: "2012 – 2016", note: "Kwara State, Nigeria" },
  ],
};

export const targetRoles = [
  "Senior DevOps Engineer",
  "Senior Platform Engineer",
  "Site Reliability Engineer",
  "Cloud Infrastructure Engineer",
  "DevOps Lead",
  "Platform Reliability Engineer",
  "Production Engineer",
  "DevSecOps Engineer",
  "Release Engineer",
  "Cloud Security Engineer",
];

// Facts only, each one stated in the CV.
export const signals = [
  { value: 6, suffix: "+", label: "Years cloud & platform engineering", detail: "AWS · GCP · Azure since 2020" },
  { value: 30, suffix: "+", label: "Subsidiaries on the platform", detail: "Incl. Kolomoni MFB · Ercaspay" },
  { value: 4, suffix: "", label: "Clouds in current estate", detail: "AWS · GCP · DigitalOcean · Akamai" },
  { value: 3, suffix: "", label: "Managed Kubernetes platforms", detail: "EKS · GKE · AKS" },
];

export type Capability = { key: string; title: string; body: string; tags: string[] };

export const capabilities: Capability[] = [
  { key: "platform", title: "Cloud & Platform Engineering", body: "Designing, operating and troubleshooting Kubernetes platforms and containerised workloads across production and non-production environments.", tags: ["Kubernetes", "Helm", "Rancher", "EKS · GKE · AKS"] },
  { key: "iac", title: "Infrastructure as Code", body: "Terraform-led automation and environment standardisation, with cloud infrastructure held in a version-controlled source of truth.", tags: ["Terraform", "Ansible", "CloudFormation"] },
  { key: "gitops", title: "CI/CD & GitOps", body: "Delivery workflows with GitHub Actions and Argo CD that make deployments repeatable and cut manual production changes.", tags: ["GitHub Actions", "Argo CD", "Jenkins"] },
  { key: "sre", title: "Site Reliability Engineering", body: "Monitoring, dashboards and alerting aligned with service-level objectives, across uptime, deployments, performance and incidents.", tags: ["Prometheus", "Grafana", "Loki", "SLOs"] },
  { key: "ops", title: "Production Operations", body: "Incident response, root-cause analysis and permanent remediation for distributed systems, under controlled change management.", tags: ["RCA", "Change Mgmt", "Runbooks"] },
  { key: "sec", title: "Cloud Security", body: "IAM, RBAC, secrets management and TLS/certificate automation built into infrastructure for a regulated environment.", tags: ["IAM", "RBAC", "Secrets", "TLS"] },
  { key: "net", title: "Networking & Data Platforms", body: "DNS, ingress, load balancing, NAT and private networking; PostgreSQL, Redis, RabbitMQ and Kafka in production.", tags: ["DNS", "Ingress", "Kafka", "Redis"] },
  { key: "enable", title: "Platform Enablement", body: "Primary engineering contact for developers, deployments and production escalations, running developer-facing platform operations.", tags: ["DX", "Migrations", "Escalations"] },
];

export type Role = {
  company: string;
  role: string;
  /** Team or function, shown after the role on the resume. */
  team?: string;
  period: string;
  start: string;
  location: string;
  /** One-line lead for the site only; the resume shows the bullets as the CV has them. */
  scope: string;
  points: string[];
  stack: string[];
};

export const experience: Role[] = [
  {
    company: "CapitalSage Holdings (Ercas)",
    role: "Lead DevOps Engineer",
    team: "Platform Engineering",
    period: "May 2025 – Present",
    start: "2025",
    location: "Lagos, Nigeria",
    scope: "Leading platform engineering for a regulated fintech group, owning production infrastructure and developer-facing platform operations.",
    points: [
      "Lead platform-focused DevOps engineering for a regulated fintech environment spanning 30+ subsidiaries, including Kolomoni MFB and Ercaspay, across AWS, GCP, DigitalOcean and Akamai Cloud.",
      "Own production infrastructure and operational support for key Kolomoni Nigeria workloads (Phlox, Savings and Corporate platforms); primary engineering contact for developers, deployments and production escalations.",
      "Design, operate and troubleshoot Kubernetes platforms and containerised workloads across production and non-production environments, covering scheduling, resource utilisation, ingress, TLS and availability.",
      "Build and maintain CI/CD and GitOps delivery workflows with GitHub Actions and Argo CD, improving deployment repeatability and reducing manual production changes.",
      "Lead infrastructure automation and environment standardisation with Terraform, moving cloud infrastructure to a version-controlled source-of-truth model.",
      "Drive service visibility across uptime, deployment status, application performance and incidents through monitoring, dashboards and alerting aligned with service-level objectives (SLOs).",
      "Support AWS and GCP cloud migrations and platform modernisation, including EKS/GKE environments, private networking, production connectivity and database platform transitions.",
      "Troubleshoot complex production failures across Kubernetes, networking, ingress, TLS, databases, Redis, RabbitMQ and cloud resources, with emphasis on permanent remediation and root-cause analysis.",
      "Implement secure infrastructure practices using IAM, RBAC, secrets management, TLS/certificate automation and controlled change management in a regulated environment.",
    ],
    stack: ["Kubernetes", "EKS", "GKE", "Terraform", "Argo CD", "GitHub Actions", "AWS", "GCP", "DigitalOcean", "Akamai Cloud", "Redis", "RabbitMQ"],
  },
  {
    company: "Seamfix",
    role: "Cloud & Infrastructure Engineer",
    period: "Apr 2024 – May 2025",
    start: "2024",
    location: "Lagos, Nigeria",
    scope: "AWS infrastructure automation, delivery pipelines and production support.",
    points: [
      "Designed and automated AWS infrastructure using Terraform and Ansible, improving environment consistency and reducing manual provisioning.",
      "Managed CI/CD pipelines and automated application deployments across development and production environments.",
      "Supported production cloud infrastructure, troubleshooting availability, performance and deployment issues across Linux and application environments.",
      "Implemented Redis-based caching to improve application responsiveness and reduce backend latency.",
    ],
    stack: ["AWS", "Terraform", "Ansible", "CI/CD", "Linux", "Redis"],
  },
  {
    company: "Prunedge Development Technology Ltd.",
    role: "Lead Cloud Infrastructure Engineer",
    period: "Jul 2021 – Apr 2024",
    start: "2021",
    location: "Lagos, Nigeria",
    scope: "Multi-cloud infrastructure, Kubernetes and delivery automation for enterprise and government workloads.",
    points: [
      "Managed multi-cloud infrastructure across AWS, Azure and GCP supporting enterprise and government workloads.",
      "Deployed and operated Kubernetes environments, including Amazon EKS and Azure AKS, for containerised microservices.",
      "Built CI/CD and GitOps workflows using GitHub Actions, Argo CD and Azure DevOps to automate application delivery across environments.",
      "Implemented Infrastructure as Code with Terraform and Ansible, improving provisioning consistency and operational repeatability.",
      "Supported distributed backend systems using Kafka and RabbitMQ, troubleshooting infrastructure and application dependencies.",
      "Investigated and resolved complex production issues across cloud, networking, Kubernetes and application platforms.",
    ],
    stack: ["AWS", "Azure", "GCP", "EKS", "AKS", "Terraform", "Ansible", "Argo CD", "GitHub Actions", "Azure DevOps", "Kafka", "RabbitMQ"],
  },
  {
    company: "Tech4Dev",
    role: "Cloud Infrastructure Engineer",
    period: "Dec 2020 – Aug 2021",
    start: "2020",
    location: "Lagos, Nigeria",
    scope: "Cloud infrastructure and DevOps practices across AWS and Azure.",
    points: [
      "Provisioned and managed AWS and Azure infrastructure across compute, networking and storage services.",
      "Automated infrastructure provisioning using AWS CloudFormation and Azure ARM Templates.",
      "Migrated on-premise Windows applications to AWS EC2, improving scalability and operational flexibility.",
      "Implemented DevOps practices across CI/CD, containerisation and infrastructure monitoring.",
    ],
    stack: ["AWS", "Azure", "EC2", "CloudFormation", "ARM Templates", "CI/CD"],
  },
  {
    company: "HAATROB Technical Services",
    role: "Technical Support Engineer",
    period: "Oct 2017 – Nov 2020",
    start: "2017",
    location: "Lagos, Nigeria",
    scope: "The troubleshooting foundation: technical support across cloud and on-premise systems.",
    points: [
      "Provided technical support and infrastructure troubleshooting across client environments.",
      "Supported deployment, maintenance and troubleshooting of cloud and on-premise systems.",
      "Installed and configured IIS web servers and supported Windows-based infrastructure.",
    ],
    stack: ["IIS", "Windows", "On-premise", "Troubleshooting"],
  },
];

/**
 * The CV's technical skills. `items` are the chips on the site; `line` is the CV's own wording for the resume,
 * set wherever the site list differs from it (services grouped under a provider, or site-only tools).
 */
export type SkillGroup = { category: string; items: string[]; line?: string };

export const skills: SkillGroup[] = [
  {
    category: "Cloud Platforms",
    line: "AWS (EKS, EC2, VPC, RDS, CloudWatch, Secrets Manager, IAM), GCP (GKE, Cloud SQL, AlloyDB), Azure (AKS, Azure DevOps), DigitalOcean, Akamai Cloud",
    items: ["AWS", "GCP", "Azure", "DigitalOcean", "Akamai Cloud", "EKS", "GKE", "AKS", "EC2", "VPC", "RDS", "Cloud SQL", "AlloyDB", "CloudWatch", "Secrets Manager", "IAM"],
  },
  { category: "Containers & Orchestration", items: ["Kubernetes", "Amazon EKS", "GKE", "AKS", "Docker", "Docker Compose", "Helm", "Rancher", "Ingress", "cert-manager"] },
  { category: "Infrastructure as Code", items: ["Terraform", "AWS CloudFormation", "Azure ARM Templates", "Ansible"] },
  {
    category: "CI/CD & GitOps",
    line: "GitHub Actions, Jenkins, Argo CD, Azure DevOps, GitOps, release automation",
    items: ["GitHub Actions", "Jenkins", "Argo CD", "Azure DevOps", "GitOps", "release automation", "SonarQube"],
  },
  { category: "Observability & SRE", items: ["Prometheus", "Grafana", "Loki", "New Relic", "Datadog", "CloudWatch", "alerting", "SLI/SLO/SLA", "incident response", "root-cause analysis", "runbooks"] },
  { category: "Databases & Messaging", items: ["PostgreSQL", "Cloud SQL", "AlloyDB", "Redis", "RabbitMQ", "Kafka", "Datastream", "replication", "backups"] },
  {
    category: "Security & Networking",
    line: "IAM, RBAC, External Secrets, AWS Secrets Manager, TLS/SSL, DNS, load balancing, NAT, private networking",
    items: ["IAM", "RBAC", "External Secrets", "AWS Secrets Manager", "Trivy", "TLS/SSL", "DNS", "load balancing", "NAT", "private networking"],
  },
  { category: "Scripting & Systems", items: ["Linux", "Bash", "Python", "YAML", "JSON"] },
];

export const certifications = [
  { name: "AWS Certified SysOps Administrator – Associate", issuer: "AWS", year: "2025", status: "earned" as const },
  { name: "AWS Cloud DevOps Engineer Nanodegree", issuer: "Udacity", year: "2023", status: "earned" as const },
  { name: "Microsoft Certified: Teams Administrator Associate", issuer: "Microsoft", year: "2022", status: "earned" as const },
  { name: "Microsoft Security, Compliance and Identity Fundamentals", issuer: "Microsoft", year: "2022", status: "earned" as const },
  { name: "AWS Certified Solutions Architect – Associate", issuer: "AWS", year: "In progress", status: "progress" as const },
];
