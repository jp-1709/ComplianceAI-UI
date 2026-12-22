# Quantbit Compliance AI — Product feature documentation

**Repository assessment:** 06-Nov-2026  
**Product stage:** connected, interactive front-end demonstration  
**Demo organisation:** KFC India Demo, with one corporate office and four restaurants

## 1. Product scope

Quantbit Compliance AI presents a multi-entity compliance operating system. The interface connects regulatory change, obligations, due dates, evidence, risk, CAPA, audit and management review records. Executive and officer views give different starting points into the same seeded data. The current repository is a working demonstration, not a deployed compliance system of record.

The seeded data contains **5 entities, 12 obligations, 5 regulatory alerts, 12 calendar tasks, 36 evidence records, 8 controlled documents, 7 risks, 10 CAPAs, 4 audits, 4 findings, 3 checklist templates and 1 management review**. Two seeded audits have issued reports. The management review has 16 inputs, 3 outputs and 3 downstream task IDs. These are demo records, not live customer data.

## 2. Feature inventory

| Area | Implemented experience | Principal route |
| --- | --- | --- |
| Access and shell | Split-screen sign-in, five-step sign-up onboarding, sign-out, light/dark theme, collapsible/mobile navigation, entity/period selector, role preview, notifications and command palette | `/login`, shared shell |
| Command Centers | Executive posture, entity comparison, due-window KPIs, exception queues, risk heat map and change timeline; officer-focused work and escalation view | `/command-center` |
| My Work | Eight work tabs, table/board/calendar presentations, SLA indicators, saved views, bulk actions and drag between board states | `/my-work` |
| Regulatory intelligence | Alert inbox and detail, AI-style summary/source presentation, affected records, impact assessment workspace and decision actions | `/regulatory/alerts` |
| Obligation management | Filterable register and record detail with requirements, applicability, due rules, evidence, tasks, linked records and audit trail | `/obligations`, `/obligations/:id` |
| Calendar | Month, annual and list views; task details; statutory-date lock and non-statutory rescheduling interaction | `/calendar` |
| Evidence Vault | Library, record preview, upload wizard, provenance fields, expiry view and coverage view | `/evidence` |
| Entity view | Profile, module health, licences, obligations, assurance records and upcoming work | `/entities/:id` |
| Quality management | Risk dashboard/register/detail, CAPA dashboard/register/detail, audit programme/execution/findings, management reviews, document control and Control Library | `/qms/*` |
| Specialist modules | Labour, Tax & GST, Secretarial and EHS dashboards, detailed records and evidence-pack views | `/labour`, `/tax`, `/secretarial`, `/ehs` |
| Reporting | Reports library, custom builder and Board Compliance Pack view | `/reports` |
| AI governance | Assistant chat demonstration, review queues, decision log and forbidden-action settings | `/ai-assistant` |
| Administration | Users/access, roles/permissions, delegation, retention, notifications and workflow settings | `/admin` |

### Quality management detail

- **Risk:** 5×5 heat map, inherent/residual/prior markers, appetite view, control effectiveness, treatment and acceptance presentation.
- **CAPA:** eight-stage visual lifecycle, Five Whys, fishbone canvas, linked evidence and independence-conflict warning.
- **Internal audit:** programme timeline, checklist execution workspace, mobile checklist screen, finding lifecycle and finding-to-CAPA links.
- **Management review:** cycle dashboard and detail, input coverage, briefing-pack builder, planner, live meeting mode, output capture and signed-minutes viewer.
- **Document control:** library, version detail/comparison, approval workspace, acknowledgement tracker and review calendar.
- **Control Library:** demo clauses for IATF 16949, ISO 9001, ISO/IEC 27001 and DPDP, reusable process templates, clause selection, readiness Q&A, auto-filled controls/evidence and locally saved process drafts. Clause summaries are product-written guidance, not licensed standard text.

### Specialist detail

- **Labour:** establishments by state, contractor scorecard, inspections, wage/register/licence signals and restricted POSH access prompt.
- **Tax & GST:** filing register, ITC reconciliation detail, notice inbox and linked CAPA/evidence context.
- **Secretarial:** director directory, board-meeting detail, MCA filing register and quorum/resolution context.
- **EHS:** incidents, monitoring points with limits, licence register and incident-to-CAPA/risk/audit chain.

## 3. Connected demo journeys

1. **Regulatory change to action:** open an alert, review its source and impact, inspect affected obligations/entities, then follow the linked task, evidence and risk context.
2. **Assurance and correction:** inspect a risk or audit finding, follow the linked CAPA, review its root-cause and action stages, then return to the evidence and management-review context.
3. **Clause to process:** choose requirements, answer readiness questions, review suggested controls/evidence, assign an owner and save a process draft for human review.
4. **Leadership review:** examine command-center exceptions, open a seeded management review, inspect its inputs/outputs and view the Board Compliance Pack.

Record pages and cross-links use seeded IDs and a shared navigation model. The visual workflows show intended transitions and safeguards; they do not imply that every approval or downstream action writes an immutable production record.

## 4. Shared UX and technical foundation

- React 19, TypeScript, Vite and TanStack Start/Router, with Tailwind CSS and Radix-based components. This is the **current repository stack**; it differs from the original React 18/React Router request.
- TanStack Query wraps asynchronous mock services and supplies cached queries, loading states and selected optimistic updates. Zustand holds shell/session preferences.
- Reusable data tables, badges, record layouts, workflow indicators, permission gates, dialogs and link components support the module pages.
- Responsive shell, keyboard command palette, skeletons, error/empty states, theme switching and reduced-motion CSS are present in the front end.
- Typed seed data lives in `src/data`; async mock operations live in `src/services`. No live REST API is connected.

## 5. Demonstration boundaries and work remaining

| Capability | Current state | Needed for production |
| --- | --- | --- |
| Authentication | Browser-local demo session and sign-up form | Identity provider, secure sessions, MFA, tenant provisioning |
| Data persistence | Seeded arrays; some mutations update only in-memory query state; Control Library drafts use localStorage | Database, API, concurrency control, versioning and durable audit log |
| AI | Seeded suggestions, review screens and governance copy | Model integration, retrieval/citations, policy enforcement, evaluations and logged human decisions |
| Evidence | Seeded provenance; upload creates demo metadata | Object storage, real file hashing, malware scan, access controls and retention enforcement |
| Exports and communications | Several buttons show confirmation toasts or demonstration views | Real PDF/XLSX generation, scheduling, delivery and watermark enforcement |
| Workflow | Visual states and some UI-level guards | Server-enforced permissions, quorum, independence, signatures and statutory-date rules |
| Compliance content | Demo Indian records and product-written clause summaries | Licensed/current standards, legal review, jurisdiction rules and customer-specific applicability |

The next engineering milestone should establish a tenant-aware API and durable record/audit model before connecting real AI or enabling regulated approvals. That foundation would allow the existing screens to become reliable operational workflows.

## 6. Source basis

This document reflects the repository as inspected on 06-Nov-2026: `src/routes`, `src/components`, `src/data`, `src/services`, `src/lib/nav.ts`, `src/lib/app-state.tsx` and `package.json`. Seed counts were evaluated directly from `src/data/kfc.ts`. Route presence and visible UI interactions were inspected in source; this is not a claim of end-to-end production testing.
