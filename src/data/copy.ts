// Site-only wording. Facts come from profile.ts (the CV); nothing here adds a claim the CV does not make.
import { profile } from "./profile";

export const mailto = `mailto:${profile.email}?subject=${encodeURIComponent("A role for you")}`;

export const city = {
  statement: "Every light out there is something people are counting on. My job is to keep them on.",
};

/** The current role in the first person. The CV's own bullets sit one click below. */
export const tonight = [
  "I own production for Kolomoni’s Phlox, Savings and Corporate platforms. Developers, deployments and escalations come to me first.",
  "I’m moving the group’s cloud infrastructure into Terraform, so Git holds the truth about what’s running.",
  "Releases go out through GitHub Actions and Argo CD, which means fewer hands in production.",
  "When something breaks, I keep going past the restart until I’ve found the cause.",
];

export type Stop = { name: string; body: string; tools: string };

export const stops: Stop[] = [
  { name: "Everyone boards at Git", body: "Application code and infrastructure get on at the same stop: a reviewed pull request.", tools: "Git, pull requests" },
  { name: "Build", body: "Tests run and the image is built. If it’s going to break, it breaks here.", tools: "GitHub Actions, Jenkins, Azure DevOps" },
  { name: "Checkpoint", body: "Every bag gets opened. Vulnerable images and failed quality gates get off the bus.", tools: "Trivy, SonarQube" },
  { name: "Plan the road", body: "Infrastructure changes are shown before they’re made, on every cloud we use.", tools: "Terraform, Ansible" },
  { name: "Sync", body: "The cluster takes what Git says and nothing else. Going back is a revert.", tools: "Argo CD, Kubernetes, Helm" },
  { name: "Last stop: production", body: "Then someone watches the road. Alerts follow service-level objectives, so a page means something.", tools: "Prometheus, Grafana, Loki" },
];

export type Choice = { label: string; reply?: string };
export type DrillStep = { say: string; ask: string; choices: Choice[] };

// A made-up incident. A choice without a reply is the right one.
export const drill: DrillStep[] = [
  {
    say: "Checkout is returning 503s and the pager won’t stop. This is a drill, so nobody’s money is at risk.",
    ask: "What’s your first move?",
    choices: [
      { label: "Restart everything", reply: "Still 503s, and now the evidence is gone. Try another." },
      { label: "Find out what changed" },
      { label: "Give it ten minutes", reply: "It’s 03:22 and your phone is ringing. Try another." },
    ],
  },
  {
    say: "Nobody deployed. The autoscaler kept adding pods until Postgres ran out of connections, so new pods can’t start and old ones can’t answer.",
    ask: "What stops the bleeding?",
    choices: [
      { label: "Add more pods", reply: "Every new pod wants connections too. It just got worse. Try another." },
      { label: "Fail over to the replica", reply: "The replica has the same limit. It fills up in a minute. Try another." },
      { label: "Cap the pods, free the connections" },
    ],
  },
  {
    say: "It’s 03:31 and checkout is fine again.",
    ask: "Now what?",
    choices: [
      { label: "Back to bed", reply: "Tempting. But it will do this again, probably on a payday. Try another." },
      { label: "Make sure it can’t happen twice" },
    ],
  },
];

export const sampleSpec = `Senior Platform Engineer (Remote)

5+ years running production infrastructure on AWS or GCP. You'll own our Kubernetes clusters (EKS), write Terraform every day, and run delivery with GitHub Actions and Argo CD. Experience with Prometheus and Grafana, SLOs, on-call and root cause analysis. PostgreSQL, Redis and Kafka in production. Solid Linux, Python or Go. Bonus: Istio, Helm, IAM and secrets management.`;
