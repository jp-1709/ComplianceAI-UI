import { demoClauses, demoFrameworks, processTemplates, type DemoClause } from "@/data/clauses";
import { entities, people } from "@/data/kfc";

export type AnswerValue = "yes" | "partial" | "no" | "na";

export interface ClauseAnswer {
  question: string;
  clauseId: string;
  answer: AnswerValue | "unanswered";
  note: string;
}

export interface ProcessDraft {
  id: string;
  name: string;
  objective: string;
  entityId: string;
  ownerId: string;
  cadence: "Monthly" | "Quarterly" | "Six-monthly" | "Annually";
  clauseIds: string[];
  controls: string[];
  evidence: string[];
  answers: ClauseAnswer[];
  status: "Draft — owner review";
  createdAt: string;
  createdBy: string;
}

const key = "quantbit-clause-process-drafts-v1";
const pause = () => new Promise((resolve) => setTimeout(resolve, 220));

export async function getClauseCatalog() {
  await pause();
  return {
    frameworks: demoFrameworks,
    clauses: demoClauses,
    templates: processTemplates,
    entities,
    people,
  };
}

export function buildProcessSuggestion(clauseIds: string[]) {
  const selected = clauseIds
    .map((id) => demoClauses.find((clause) => clause.id === id))
    .filter((clause): clause is DemoClause => Boolean(clause));
  const areas = [...new Set(selected.map((clause) => clause.processArea))];
  const singleArea = areas[0] ?? "Compliance";
  return {
    name: areas.length === 1 ? `${singleArea} process` : "Integrated compliance control process",
    objective:
      areas.length === 1
        ? `Operate and review ${singleArea.toLowerCase()} across the selected requirements.`
        : `Operate one coordinated process covering ${areas.join(", ").toLowerCase()}.`,
    controls: [...new Set(selected.flatMap((clause) => clause.controls))],
    evidence: [...new Set(selected.flatMap((clause) => clause.evidence))],
    answers: selected.flatMap((clause) =>
      clause.questions.map((question) => ({
        clauseId: clause.id,
        question,
        answer: "unanswered" as const,
        note: "",
      })),
    ),
    areas,
  };
}

export async function getProcessDrafts(): Promise<ProcessDraft[]> {
  await pause();
  if (typeof window === "undefined") return [];
  try {
    const value = JSON.parse(window.localStorage.getItem(key) ?? "[]") as ProcessDraft[];
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export async function saveProcessDraft(
  input: Omit<ProcessDraft, "id" | "status" | "createdAt" | "createdBy">,
  createdBy: string,
) {
  if (!input.clauseIds.length) throw new Error("Choose at least one clause.");
  if (!input.name.trim() || !input.objective.trim())
    throw new Error("Process name and objective are required.");
  if (!entities.some((entity) => entity.id === input.entityId))
    throw new Error("Choose a valid entity.");
  if (!people.some((person) => person.id === input.ownerId))
    throw new Error("Choose a valid process owner.");
  const validIds = new Set(demoClauses.map((clause) => clause.id));
  if (input.clauseIds.some((id) => !validIds.has(id))) throw new Error("Unknown clause selected.");

  const existing = await getProcessDrafts();
  const draft: ProcessDraft = {
    ...input,
    id: `PROC-${String(existing.length + 1).padStart(3, "0")}`,
    name: input.name.trim(),
    objective: input.objective.trim(),
    status: "Draft — owner review",
    createdAt: new Date().toISOString(),
    createdBy,
  };
  window.localStorage.setItem(key, JSON.stringify([draft, ...existing]));
  return draft;
}
