import { experience, skills } from "@/data/profile";

/** Ways a job spec might write each tool on the CV. Anything not listed is matched by its own name. */
const aliases: Record<string, RegExp> = {
  AWS: /\baws\b|amazon web services/i,
  GCP: /\bgcp\b|google cloud/i,
  Azure: /\bazure\b/i,
  "Akamai Cloud": /\bakamai\b|\blinode\b/i,
  DigitalOcean: /digital ?ocean/i,
  EKS: /\beks\b/i,
  GKE: /\bgke\b/i,
  AKS: /\baks\b/i,
  "Cloud SQL": /cloud ?sql\b/i,
  "Secrets Manager": /secrets? manage(r|ment)/i,
  Kubernetes: /\bkubernetes\b|\bk8s\b/i,
  Docker: /\bdocker\b|containeri[sz]/i,
  "Docker Compose": /docker[- ]compose/i,
  Ingress: /\bingress\b/i,
  "AWS CloudFormation": /cloud ?formation/i,
  "Azure ARM Templates": /\barm templates?\b/i,
  "GitHub Actions": /git ?hub actions/i,
  "Argo CD": /\bargo ?-?cd\b/i,
  GitOps: /\bgit ?-?ops\b/i,
  "release automation": /release (automation|engineering|management)|\bci ?\/ ?cd\b|continuous (integration|delivery|deployment)/i,
  SonarQube: /\bsonar(qube)?\b/i,
  "New Relic": /new ?relic/i,
  Datadog: /data ?dog/i,
  CloudWatch: /cloud ?watch/i,
  alerting: /\balert(s|ing)?\b/i,
  "SLI/SLO/SLA": /\bsl[ioa]s?\b|service[- ]level/i,
  "incident response": /incident (response|management|command)|\bon[- ]?call\b/i,
  "root-cause analysis": /root[- ]cause|\brca\b|post-?mortems?/i,
  runbooks: /\b(run|play)-?books?\b/i,
  PostgreSQL: /\bpostgres(ql)?\b/i,
  replication: /\breplication\b/i,
  backups: /\bback-?ups?\b|disaster recovery/i,
  RBAC: /\brbac\b|role[- ]based access/i,
  "TLS/SSL": /\b(tls|ssl)\b/i,
  "load balancing": /load[- ]balanc/i,
  NAT: /\bNAT\b/,
  "private networking": /private (network|subnet|link)|vpc peering/i,
  Linux: /\blinux\b|\bunix\b/i,
  Bash: /\bbash\b|shell script/i,
  YAML: /\bya?ml\b/i,
};

/** Common asks that are not on the CV. Listed so the result is honest in both directions. */
const elsewhere: Record<string, RegExp> = {
  Go: /\bgolang\b|\bGo\b(?=\s*([,./);]|and\b|or\b|programming|$))/m,
  Java: /\bjava\b/i,
  "Node.js": /\bnode(\.?js)\b/i,
  TypeScript: /\btypescript\b/i,
  Ruby: /\bruby\b/i,
  "C#": /(?<!\w)c#/i,
  ".NET": /(?<!\w)(?:asp)?\.net\b/i,
  Kotlin: /\bkotlin\b/i,
  Rust: /\brust\b/i,
  PowerShell: /\bpowershell\b/i,
  Pulumi: /\bpulumi\b/i,
  Terragrunt: /\bterragrunt\b/i,
  Crossplane: /\bcrossplane\b/i,
  Packer: /\bpacker\b/i,
  "AWS CDK": /\bcdk\b/i,
  Chef: /\bChef\b/,
  Puppet: /\bpuppet\b/i,
  OpenShift: /\bopenshift\b/i,
  Nomad: /\bnomad\b/i,
  ECS: /\becs\b|\bfargate\b/i,
  Lambda: /\blambda\b|\bserverless\b/i,
  "Cloud Run": /\bcloud ?run\b/i,
  Istio: /\bistio\b/i,
  Cilium: /\bcilium\b/i,
  Linkerd: /\blinkerd\b/i,
  Envoy: /\benvoy\b/i,
  Karpenter: /\bkarpenter\b/i,
  Kustomize: /\bkustomize\b/i,
  "HashiCorp Vault": /\bvault\b/i,
  Consul: /\bconsul\b/i,
  Flux: /\bflux(cd)?\b/i,
  "GitLab CI": /\bgitlab\b/i,
  CircleCI: /\bcircle ?ci\b/i,
  Spinnaker: /\bspinnaker\b/i,
  Tekton: /\btekton\b/i,
  Bitbucket: /\bbitbucket\b/i,
  Splunk: /\bsplunk\b/i,
  Elasticsearch: /\belastic ?search\b|\belk\b|\bopensearch\b/i,
  OpenTelemetry: /\bopentelemetry\b|\botel\b/i,
  Dynatrace: /\bdynatrace\b/i,
  PagerDuty: /\bpagerduty\b/i,
  Sentry: /\bsentry\b/i,
  MongoDB: /\bmongo(db)?\b/i,
  MySQL: /\bmysql\b/i,
  Oracle: /\boracle\b/i,
  "SQL Server": /\b(?:ms ?sql|sql server)\b/i,
  DynamoDB: /\bdynamo ?db\b/i,
  Cassandra: /\bcassandra\b/i,
  Snowflake: /\bsnowflake\b/i,
  BigQuery: /\bbig ?query\b/i,
  Airflow: /\bairflow\b/i,
  Nginx: /\bnginx\b/i,
  Cloudflare: /\bcloudflare\b/i,
  Snyk: /\bsnyk\b/i,
  OPA: /\bopa\b|open policy agent/i,
  VMware: /\bvmware\b/i,
  "SOC 2": /\bsoc ?2\b/i,
  "PCI DSS": /\bpci\b/i,
  "ISO 27001": /\biso ?27001\b/i,
  CKA: /\bck(a|ad|s)\b/i,
};

const twin: Record<string, string> = { "Amazon EKS": "EKS", "AWS Secrets Manager": "Secrets Manager" };

/** The CV's skill groups with each tool shown once. */
export const floors = (() => {
  const seen = new Set<string>();
  return skills.map((g) => ({
    category: g.category,
    items: g.items.filter((i) => {
      const name = twin[i] ?? i;
      if (seen.has(name)) return false;
      seen.add(name);
      return true;
    }),
  }));
})();

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const tools = floors.flatMap((f) => f.items).map((name) => ({ name, re: aliases[name] ?? new RegExp(`(?<![\\w-])${escape(name)}(?![\\w-])`, "i") }));

export type Match = {
  lit: string[];
  missing: string[];
  /** Highest minimum years the spec asks for, if it says. */
  years: number | null;
  used: { company: string; tools: string[] }[];
};

export function match(spec: string): Match {
  const lit = tools.filter((t) => t.re.test(spec)).map((t) => t.name);
  const missing = Object.entries(elsewhere).filter(([, re]) => re.test(spec)).map(([name]) => name);
  // "For over 15 years we have…" is the company talking about itself, not a requirement.
  const asked = [...spec.matchAll(/(?<!\d)(?<!\bfor (?:over|more than|nearly|almost|the (?:past|last)) )(\d{1,2})\s*\+?\s*(?:(?:-|–|to)\s*\d{1,2}\s*\+?\s*)?(?:years|yrs)(?!\s+(?:ago|old|in business))/gi)].map((m) => Number(m[1])).filter((n) => n > 0 && n <= 20);
  const same = (stack: string, tool: string) => stack === tool || (tool === "AWS CloudFormation" && stack === "CloudFormation") || (tool === "Azure ARM Templates" && stack === "ARM Templates") || (tool === "release automation" && stack === "CI/CD");
  const used = experience
    .map((r) => ({ company: r.company, tools: lit.filter((t) => r.stack.some((s) => same(s, t))) }))
    .filter((r) => r.tools.length);
  return { lit, missing, years: asked.length ? Math.max(...asked) : null, used };
}
