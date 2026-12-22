export type FrameworkId = "iatf" | "iso9001" | "iso27001" | "dpdp";

export interface DemoClause {
  id: string;
  framework: FrameworkId;
  reference: string;
  title: string;
  summary: string;
  processArea: string;
  controls: string[];
  evidence: string[];
  questions: string[];
  sourceUrl: string;
  status: "Approved" | "Review due";
  position: "Standard" | "Fallback";
  version: string;
  owner: string;
  nextReview: string;
  tags: string[];
}

export interface ProcessTemplate {
  id: string;
  name: string;
  description: string;
  processArea: string;
  clauseIds: string[];
  owner: string;
  version: string;
  status: "Published" | "Draft";
  updatedAt: string;
  estimatedMinutes: number;
}

export const demoFrameworks: { id: FrameworkId; label: string; edition: string; note: string }[] = [
  {
    id: "iatf",
    label: "IATF 16949",
    edition: "2016",
    note: "Automotive quality management · applicability review required for this demo organisation",
  },
  {
    id: "iso9001",
    label: "ISO 9001",
    edition: "2026",
    note: "Quality management · 2026 edition demo mapping",
  },
  {
    id: "iso27001",
    label: "ISO/IEC 27001",
    edition: "2022",
    note: "Information security management",
  },
  {
    id: "dpdp",
    label: "DPDP Act",
    edition: "2023",
    note: "India digital personal data protection · legal applicability review required",
  },
];

// Product-written demo summaries. Licensed standards text is not reproduced here.
export const demoClauses: DemoClause[] = [
  {
    id: "IATF-8.5.1.1",
    framework: "iatf",
    reference: "8.5.1.1",
    title: "Control plan",
    summary: "Plan and monitor key manufacturing controls and responses to process variation.",
    processArea: "Operational controls",
    controls: [
      "Maintain a reviewed control plan for each in-scope process",
      "Define reaction steps when a process characteristic is out of control",
    ],
    evidence: [
      "Approved control plan",
      "Process monitoring record",
      "Reaction and disposition record",
    ],
    questions: [
      "Is the current control plan available at point of use?",
      "Were out-of-control results dispositioned and recorded?",
    ],
    sourceUrl: "https://www.iatfglobaloversight.org/iatf-publications/",
    status: "Review due",
    position: "Standard",
    version: "2.1",
    owner: "Quality Systems",
    nextReview: "15 Nov 2026",
    tags: ["control plan", "manufacturing", "operations"],
  },
  {
    id: "IATF-9.2.2.3",
    framework: "iatf",
    reference: "9.2.2.3",
    title: "Manufacturing process audit",
    summary: "Audit in-scope manufacturing processes against defined requirements and controls.",
    processArea: "Internal assurance",
    controls: ["Schedule risk-based process audits", "Track findings and independent follow-up"],
    evidence: [
      "Approved audit programme",
      "Completed process audit checklist",
      "Finding and follow-up record",
    ],
    questions: [
      "Was this process audited to the planned scope?",
      "Are findings linked to corrective actions?",
    ],
    sourceUrl: "https://www.iatfglobaloversight.org/iatf-publications/",
    status: "Approved",
    position: "Fallback",
    version: "1.4",
    owner: "Internal Audit",
    nextReview: "12 Feb 2027",
    tags: ["process audit", "assurance"],
  },
  {
    id: "IATF-10.2.3",
    framework: "iatf",
    reference: "10.2.3",
    title: "Problem solving",
    summary:
      "Use a documented approach to containment, root cause, systemic action and effectiveness review.",
    processArea: "Corrective action",
    controls: [
      "Record containment and root cause",
      "Verify effectiveness independently before closure",
    ],
    evidence: ["Problem-solving record", "Root-cause analysis", "Effectiveness verification"],
    questions: [
      "Was containment recorded before permanent action?",
      "Was effectiveness verified after implementation?",
    ],
    sourceUrl:
      "https://www.iatfglobaloversight.org/wp/wp-content/uploads/2021/04/IATF-16949-SIs-April-2021.pdf",
    status: "Approved",
    position: "Standard",
    version: "3.0",
    owner: "Quality Systems",
    nextReview: "28 Jan 2027",
    tags: ["problem solving", "root cause", "capa"],
  },
  {
    id: "ISO9001-4.4",
    framework: "iso9001",
    reference: "4.4",
    title: "Quality management processes",
    summary: "Define, operate and improve the processes needed for the quality management system.",
    processArea: "Process governance",
    controls: [
      "Identify process owners, inputs, outputs and interactions",
      "Review process measures and improvement actions",
    ],
    evidence: ["Process map", "Process owner assignment", "Performance review record"],
    questions: [
      "Are inputs, outputs and owners defined?",
      "Is performance reviewed against planned results?",
    ],
    sourceUrl: "https://www.iso.org/standard/9001",
    status: "Approved",
    position: "Standard",
    version: "2.3",
    owner: "Quality Systems",
    nextReview: "10 Mar 2027",
    tags: ["process map", "ownership", "performance"],
  },
  {
    id: "ISO9001-7.5",
    framework: "iso9001",
    reference: "7.5",
    title: "Documented information",
    summary:
      "Control the creation, update, availability and protection of quality records and documents.",
    processArea: "Document control",
    controls: [
      "Approve and version controlled documents",
      "Restrict obsolete versions and retain evidence of changes",
    ],
    evidence: [
      "Controlled document register",
      "Approval history",
      "Version comparison and acknowledgements",
    ],
    questions: [
      "Is the current approved version available?",
      "Can changes and approvals be traced?",
    ],
    sourceUrl: "https://www.iso.org/standard/9001",
    status: "Approved",
    position: "Standard",
    version: "4.2",
    owner: "Document Control",
    nextReview: "18 Dec 2026",
    tags: ["documents", "versions", "approvals"],
  },
  {
    id: "ISO9001-10.2",
    framework: "iso9001",
    reference: "10.2",
    title: "Nonconformity and corrective action",
    summary:
      "Respond to nonconformities, address causes and review the effectiveness of action taken.",
    processArea: "Corrective action",
    controls: [
      "Log nonconformities and containment",
      "Approve corrective plans and verify effectiveness",
    ],
    evidence: ["Nonconformity record", "CAPA plan", "Effectiveness verification"],
    questions: [
      "Was the cause assessed before the action plan?",
      "Was recurrence checked after action?",
    ],
    sourceUrl: "https://www.iso.org/standard/9001",
    status: "Approved",
    position: "Standard",
    version: "3.1",
    owner: "Quality Systems",
    nextReview: "05 Feb 2027",
    tags: ["nonconformity", "corrective action", "effectiveness"],
  },
  {
    id: "ISO27001-6.1.2",
    framework: "iso27001",
    reference: "6.1.2",
    title: "Information security risk assessment",
    summary: "Define and apply a consistent information security risk assessment process.",
    processArea: "Security risk management",
    controls: [
      "Define risk criteria and owners",
      "Reassess material security risks on a planned cadence",
    ],
    evidence: [
      "Risk assessment method",
      "Security risk register",
      "Review and treatment decisions",
    ],
    questions: [
      "Are risk criteria documented?",
      "Are material changes reflected in the risk register?",
    ],
    sourceUrl: "https://www.iso.org/standard/27001",
    status: "Approved",
    position: "Standard",
    version: "2.0",
    owner: "Information Security",
    nextReview: "22 Jan 2027",
    tags: ["risk assessment", "isms", "risk owner"],
  },
  {
    id: "ISO27001-7.5",
    framework: "iso27001",
    reference: "7.5",
    title: "Documented information",
    summary: "Maintain and control information required for the security management system.",
    processArea: "Document control",
    controls: [
      "Approve and version security policies",
      "Protect access to sensitive controlled information",
    ],
    evidence: ["Security policy register", "Approval and revision history", "Access review log"],
    questions: ["Are current policies identifiable?", "Is access appropriate to sensitivity?"],
    sourceUrl: "https://www.iso.org/standard/27001",
    status: "Review due",
    position: "Fallback",
    version: "1.8",
    owner: "Information Security",
    nextReview: "20 Nov 2026",
    tags: ["policy", "access", "document control"],
  },
  {
    id: "ISO27001-9.2",
    framework: "iso27001",
    reference: "9.2",
    title: "Internal audit",
    summary: "Plan and perform independent audits of the information security management system.",
    processArea: "Internal assurance",
    controls: ["Maintain an ISMS audit programme", "Record findings and corrective follow-up"],
    evidence: ["ISMS audit programme", "Audit working papers", "Finding closure evidence"],
    questions: ["Is audit scope risk based?", "Is auditor independence documented?"],
    sourceUrl: "https://www.iso.org/standard/27001",
    status: "Approved",
    position: "Standard",
    version: "2.5",
    owner: "Internal Audit",
    nextReview: "14 Apr 2027",
    tags: ["isms", "audit", "independence"],
  },
  {
    id: "DPDP-5",
    framework: "dpdp",
    reference: "Section 5",
    title: "Notice",
    summary: "Provide an appropriate notice when seeking consent for personal data processing.",
    processArea: "Privacy notice and consent",
    controls: [
      "Maintain reviewed privacy notices by processing purpose",
      "Record when and how notices were presented",
    ],
    evidence: ["Approved notice version", "Notice delivery record", "Purpose inventory"],
    questions: [
      "Is the notice available to the data principal?",
      "Does it identify the processing purpose?",
    ],
    sourceUrl:
      "https://www.meity.gov.in/static/uploads/2024/02/Digital-Personal-Data-Protection-Act-2023.pdf",
    status: "Approved",
    position: "Standard",
    version: "1.3",
    owner: "Privacy Office",
    nextReview: "08 Jan 2027",
    tags: ["notice", "purpose", "data principal"],
  },
  {
    id: "DPDP-6",
    framework: "dpdp",
    reference: "Section 6",
    title: "Consent",
    summary:
      "Capture and manage consent in line with the stated processing purpose and withdrawal rights.",
    processArea: "Privacy notice and consent",
    controls: [
      "Capture affirmative consent against a defined purpose",
      "Route and record withdrawal requests",
    ],
    evidence: ["Consent event log", "Withdrawal request record", "Processor notification record"],
    questions: [
      "Can consent be traced to a specific purpose?",
      "Is withdrawal reflected in downstream processing?",
    ],
    sourceUrl:
      "https://www.meity.gov.in/static/uploads/2024/02/Digital-Personal-Data-Protection-Act-2023.pdf",
    status: "Approved",
    position: "Standard",
    version: "1.5",
    owner: "Privacy Office",
    nextReview: "08 Jan 2027",
    tags: ["consent", "withdrawal", "processing"],
  },
  {
    id: "DPDP-8",
    framework: "dpdp",
    reference: "Section 8",
    title: "Data fiduciary obligations",
    summary: "Govern personal data processing with safeguards and accountable oversight.",
    processArea: "Privacy operations",
    controls: [
      "Maintain a processing and processor inventory",
      "Review security safeguards and incident escalation",
    ],
    evidence: ["Processing inventory", "Security control review", "Incident escalation record"],
    questions: [
      "Are processing activities and processors known?",
      "Can safeguard and incident decisions be evidenced?",
    ],
    sourceUrl:
      "https://www.meity.gov.in/static/uploads/2024/02/Digital-Personal-Data-Protection-Act-2023.pdf",
    status: "Review due",
    position: "Fallback",
    version: "1.2",
    owner: "Privacy Office",
    nextReview: "25 Nov 2026",
    tags: ["fiduciary", "processor", "safeguards"],
  },
];

export const processTemplates: ProcessTemplate[] = [
  {
    id: "TPL-QMS-001",
    name: "Controlled document lifecycle",
    description:
      "Create, approve, release and periodically review controlled SOPs with traceable versions.",
    processArea: "Document control",
    clauseIds: ["ISO9001-7.5", "ISO27001-7.5"],
    owner: "Document Control",
    version: "3.2",
    status: "Published",
    updatedAt: "24 Oct 2026",
    estimatedMinutes: 8,
  },
  {
    id: "TPL-QMS-002",
    name: "Nonconformity and CAPA",
    description:
      "Route containment, root-cause analysis, corrective action and effectiveness verification.",
    processArea: "Corrective action",
    clauseIds: ["ISO9001-10.2", "IATF-10.2.3"],
    owner: "Quality Systems",
    version: "2.7",
    status: "Published",
    updatedAt: "29 Oct 2026",
    estimatedMinutes: 10,
  },
  {
    id: "TPL-ISMS-003",
    name: "Information security risk review",
    description:
      "Assess security risks, assign owners and connect treatment decisions to assurance evidence.",
    processArea: "Security risk management",
    clauseIds: ["ISO27001-6.1.2", "ISO27001-9.2"],
    owner: "Information Security",
    version: "1.9",
    status: "Published",
    updatedAt: "17 Oct 2026",
    estimatedMinutes: 7,
  },
  {
    id: "TPL-PRIV-004",
    name: "Privacy notice and consent",
    description:
      "Govern notice publication, consent capture, withdrawal and downstream processing updates.",
    processArea: "Privacy notice and consent",
    clauseIds: ["DPDP-5", "DPDP-6", "DPDP-8"],
    owner: "Privacy Office",
    version: "1.4",
    status: "Draft",
    updatedAt: "02 Nov 2026",
    estimatedMinutes: 12,
  },
];
