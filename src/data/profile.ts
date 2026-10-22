// Single source of truth for the portfolio and the printable resume (/resume.html).
// Every claim here should be defensible in an interview; no invented metrics.

export const profile = {
  name: "Adeola Daniel-Oriazowan",
  firstName: "Adeola",
  lastName: "Daniel-Oriazowan",
  title: "Senior DevOps & Platform Engineer",
  headline:
    "Senior DevOps & Platform Engineer | SRE | Cloud Infrastructure | Kubernetes | Terraform | DevSecOps | AWS & GCP | CI/CD & GitOps | Incident Response",
  tagline: "I build, automate, secure and operate the cloud platforms that production depends on.",
  location: "Lagos, Nigeria",
  timezone: "Africa/Lagos",
  availability: "Open to remote & international roles",
  email: "adeifeib@gmail.com",
  phone: "+234 816 080 6303",
  linkedin: "https://www.linkedin.com/in/adeoladaniel-oriazowan/",
  github: "https://github.com/ayanfe5",
  resumePdf: "/Adeola_Daniel-Oriazowan-RESUME.pdf",
  summary: [
    "Senior DevOps & Platform Engineer focused on building, automating, securing and operating reliable cloud infrastructure for production applications, distributed systems and fintech platforms.",
    "My work spans the full infrastructure lifecycle: provisioning with Infrastructure as Code, Kubernetes platforms, CI/CD and GitOps delivery, observability, production troubleshooting, incident resolution and infrastructure security.",
    "Today I run cloud infrastructure and platform operations across the CapitalSage ecosystem on AWS, GCP, DigitalOcean and Akamai Cloud, supporting business-critical applications for multiple subsidiaries.",
  ],
  education: [
    {
      degree: "M.Sc. Information Security",
      institution: "Postgraduate study, incoming",
      period: "Starting Jan 2027",
      note: "Deepening a practical cloud & production background into security engineering.",
    },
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

// Facts only: derived from the experience timeline below.
export const signals = [
  { value: 9, suffix: "", label: "Years in production ops", detail: "Support desk (2017) → Lead DevOps (2025)" },
  { value: 4, suffix: "", label: "Clouds in current estate", detail: "AWS · GCP · DigitalOcean · Akamai" },
  { value: 4, suffix: "", label: "Countries served", detail: "UK · UAE · Uganda · Nigeria" },
  { value: 6, suffix: "+", label: "Years cloud engineering", detail: "AWS · Azure · GCP since 2020" },
];

export type Capability = { key: string; title: string; body: string; tags: string[] };

export const capabilities: Capability[] = [
  { key: "platform", title: "Cloud & Platform Engineering", body: "Designing, deploying and maintaining scalable cloud infrastructure and Kubernetes-based platforms.", tags: ["Kubernetes", "Helm", "Rancher", "GKE · EKS · AKS"] },
  { key: "iac", title: "Infrastructure as Code", body: "Terraform and automation for consistent, repeatable, reviewable infrastructure.", tags: ["Terraform", "Ansible", "CloudFormation"] },
  { key: "gitops", title: "CI/CD & GitOps", body: "Automated delivery with GitHub Actions and Argo CD for safer, more reliable, auditable releases.", tags: ["GitHub Actions", "Argo CD", "GitOps"] },
  { key: "sre", title: "Site Reliability Engineering", body: "Service-health monitoring, observability, production troubleshooting and incident response that strengthens availability.", tags: ["Observability", "New Relic", "CloudWatch", "Prometheus"] },
  { key: "ops", title: "Production Operations", body: "Deployment coordination, incident investigation, root-cause analysis, change management and service recovery.", tags: ["RCA", "Change Mgmt", "Runbooks"] },
  { key: "sec", title: "Cloud Security & DevSecOps", body: "Least-privilege access, secrets management and security built into cloud and deployment workflows.", tags: ["IAM", "Secrets", "Trivy", "SonarQube"] },
  { key: "net", title: "Networking & Distributed Systems", body: "Connectivity, ingress, DNS and load balancing across distributed environments; Kafka, RabbitMQ and Redis in production.", tags: ["DNS", "Ingress", "Kafka", "Redis"] },
  { key: "enable", title: "Platform Enablement", body: "Partnering with application, infrastructure and security teams to cut operational friction and make platforms easy to run.", tags: ["DX", "Docs", "Collaboration"] },
];

export type Role = {
  company: string;
  role: string;
  period: string;
  start: string;
  location: string;
  scope: string;
  points: string[];
  stack: string[];
};

export const experience: Role[] = [
  {
    company: "CapitalSage Holdings",
    role: "Lead DevOps Engineer",
    period: "May 2025 – Present",
    start: "2025",
    location: "North America · Africa · Europe · Asia",
    scope: "Cloud infrastructure, DevOps automation, platform operations and production reliability across multiple businesses in the CapitalSage ecosystem.",
    points: [
      "Design, deploy and maintain cloud infrastructure across AWS, GCP, DigitalOcean and Akamai Cloud for fintech and other business-critical applications.",
      "Build and operate Kubernetes platforms on GCP with Helm and Rancher, covering containerised workloads, resource management, deployment reliability and service availability.",
      "Run CI/CD with GitHub Actions and GitOps delivery with Argo CD for consistent, controlled releases.",
      "Provision and manage infrastructure with Terraform for repeatable, maintainable environments.",
      "Support production through monitoring (New Relic, CloudWatch), troubleshooting, incident investigation and coordinated service recovery.",
      "Operate distributed messaging and caching with Kafka, RabbitMQ and Redis; own DNS, load balancing, ingress and connectivity.",
      "Embed security into delivery: IAM, secrets management, Trivy container scanning and SonarQube quality gates.",
      "Give stakeholders across the group visibility into service health, deployment status, performance and incidents.",
    ],
    stack: ["Kubernetes", "Terraform", "AWS", "GCP", "DigitalOcean", "Akamai", "Argo CD", "GitHub Actions", "Helm", "Rancher", "Kafka", "Trivy"],
  },
  {
    company: "Seamfix",
    role: "Cloud & Infrastructure Engineer",
    period: "Apr 2024 – May 2025",
    start: "2024",
    location: "Lagos",
    scope: "Cloud infrastructure and supporting services for teams and applications in the UK, UAE, Uganda and Nigeria.",
    points: [
      "Provisioned and automated AWS infrastructure with Terraform and Ansible.",
      "Managed CI/CD pipelines, automated deployments and system patching and upgrades.",
      "Managed infrastructure access and identity with JumpCloud for controlled system access.",
      "Investigated infrastructure and connectivity issues with partner teams to restore service and keep operations running.",
      "Improved application performance with Redis caching strategies.",
    ],
    stack: ["AWS", "Terraform", "Ansible", "JumpCloud", "Redis", "CI/CD"],
  },
  {
    company: "Prunedge",
    role: "Cloud Infrastructure Engineer",
    period: "Jul 2021 – Mar 2024",
    start: "2021",
    location: "Lagos",
    scope: "Multi-cloud infrastructure for development, deployment and production operations across fintech and EdTech platforms.",
    points: [
      "Managed AWS, Azure, GCP and DigitalOcean resources; orchestrated containerised apps on EKS and AKS.",
      "Built CI/CD with Argo CD, GitHub Actions and Azure DevOps to automate build, test and deployment.",
      "Containerised services with Docker and Docker Compose; applied Terraform and Ansible to provisioning and upgrades.",
      "Integrated Kafka and RabbitMQ for scalable backend services.",
      "Implemented monitoring and logging for visibility, performance troubleshooting and reliability across dev, staging and production.",
    ],
    stack: ["AWS", "Azure", "GCP", "EKS", "AKS", "Docker", "Argo CD", "Azure DevOps", "Kafka"],
  },
  {
    company: "Tech4Dev",
    role: "Cloud Infrastructure Engineer",
    period: "Dec 2020 – Aug 2021",
    start: "2020",
    location: "Lagos",
    scope: "Early cloud engineering for EdTech and social-impact platforms.",
    points: [
      "Provisioned AWS and Azure infrastructure with CloudFormation and ARM templates.",
      "Migrated on-premise Windows applications to AWS EC2, improving performance by 60%.",
      "Implemented CI/CD pipelines and supported production, staging and dev environments.",
      "Investigated security, deployment and performance issues across application infrastructure.",
    ],
    stack: ["AWS", "Azure", "EC2", "CloudFormation", "ARM", "CI/CD"],
  },
  {
    company: "HAATROB Technical Services",
    role: "Technical Support Engineer",
    period: "Oct 2017 – Nov 2020",
    start: "2017",
    location: "Lagos",
    scope: "The troubleshooting foundation: software, hardware and IT infrastructure.",
    points: [
      "Troubleshot software, hardware and infrastructure issues to keep systems available.",
      "Configured infrastructure components including IIS on Windows Server; introduced monitoring and logging.",
      "Supported customers and internal stakeholders through investigation and clear resolution steps.",
    ],
    stack: ["Windows Server", "IIS", "Monitoring", "IT Ops"],
  },
];

export const skillTiers = [
  { tier: "Core", note: "Primary identity", skills: ["Kubernetes", "AWS", "Terraform", "GCP", "Platform Engineering", "CI/CD", "Infrastructure as Code", "SRE", "Docker"] },
  { tier: "Production", note: "Automation & operations", skills: ["GitHub Actions", "Argo CD", "GitOps", "Linux", "Helm", "Rancher", "Observability", "New Relic", "CloudWatch", "Prometheus", "Grafana", "Incident Management", "Root Cause Analysis", "Cloud Networking", "Kafka", "RabbitMQ", "Redis"] },
  { tier: "Security", note: "Resilience & DevSecOps", skills: ["Cloud Security", "DevSecOps", "IAM", "Secrets Management", "Least Privilege", "Trivy", "SonarQube", "JumpCloud", "Disaster Recovery"] },
  { tier: "Breadth", note: "Also in the toolbox", skills: ["Azure", "DigitalOcean", "Akamai / Linode", "Ansible", "CloudFormation", "ARM / Bicep", "Azure DevOps", "Jenkins", "Python", "Bash", "PostgreSQL", "MySQL", "MongoDB"] },
];

export const certifications = [
  { name: "AWS Cloud DevOps Engineer Nanodegree", issuer: "Udacity", year: "2023", status: "earned" as const },
  { name: "Microsoft Security, Compliance & Identity Fundamentals", issuer: "Microsoft", year: "2022", status: "earned" as const },
  { name: "Microsoft Teams Administrator Associate", issuer: "Microsoft", year: "2022", status: "earned" as const },
  { name: "AWS SysOps Administrator Associate track", issuer: "Udemy", year: "2025", status: "training" as const },
  { name: "AWS Certified Solutions Architect Associate", issuer: "AWS", year: "In progress", status: "progress" as const },
  { name: "Microsoft Certified: DevOps Engineer Expert", issuer: "Microsoft", year: "In progress", status: "progress" as const },
];
