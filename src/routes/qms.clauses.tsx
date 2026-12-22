import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  BookOpenText,
  Check,
  ChevronDown,
  CircleHelp,
  ClipboardList,
  Clock3,
  ExternalLink,
  FileCheck2,
  Files,
  LibraryBig,
  ListFilter,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Workflow,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  demoFrameworks,
  type DemoClause,
  type FrameworkId,
  type ProcessTemplate,
} from "@/data/clauses";
import {
  buildProcessSuggestion,
  getClauseCatalog,
  getProcessDrafts,
  saveProcessDraft,
  type AnswerValue,
  type ClauseAnswer,
  type ProcessDraft,
} from "@/services/clauses";
import { useAppState, useCurrentPerson } from "@/lib/app-state";
import { Breadcrumbs, Panel } from "@/components/grc/widgets";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/qms/clauses")({
  head: () => ({ meta: [{ title: "Control Library — Quantbit Compliance AI" }] }),
  component: ClauseToProcessPage,
});

const answerLabels: { value: AnswerValue; label: string }[] = [
  { value: "yes", label: "Yes" },
  { value: "partial", label: "Partial" },
  { value: "no", label: "No" },
  { value: "na", label: "N/A" },
];

function ClauseToProcessPage() {
  const queryClient = useQueryClient();
  const scopeEntity = useAppState((state) => state.entityId);
  const me = useCurrentPerson();
  const catalogQuery = useQuery({
    queryKey: ["qms", "clause-catalog"],
    queryFn: getClauseCatalog,
    staleTime: 5 * 60_000,
  });
  const draftsQuery = useQuery({
    queryKey: ["qms", "clause-process-drafts"],
    queryFn: getProcessDrafts,
  });
  const [framework, setFramework] = useState<FrameworkId | "all">("all");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [objective, setObjective] = useState("");
  const [entityId, setEntityId] = useState(scopeEntity === "all" ? "ent-mumbai" : scopeEntity);
  const [ownerId, setOwnerId] = useState(me.id);
  const [cadence, setCadence] = useState<ProcessDraft["cadence"]>("Quarterly");
  const [answers, setAnswers] = useState<ClauseAnswer[]>([]);
  const [generated, setGenerated] = useState(false);
  const [activeDraft, setActiveDraft] = useState<string | null>(null);
  const [workspaceTab, setWorkspaceTab] = useState("library");
  const clauses = catalogQuery.data?.clauses ?? [];
  const suggestion = useMemo(() => buildProcessSuggestion(selectedIds), [selectedIds]);
  const selectedClauses = selectedIds
    .map((id) => clauses.find((clause) => clause.id === id))
    .filter((clause): clause is DemoClause => Boolean(clause));
  const filteredClauses = clauses.filter((clause) => {
    if (framework !== "all" && clause.framework !== framework) return false;
    const text = `${clause.reference} ${clause.title} ${clause.summary} ${clause.processArea}`;
    return text.toLowerCase().includes(search.trim().toLowerCase());
  });
  const draftCount = draftsQuery.data?.length ?? 0;

  const mutation = useMutation({
    mutationFn: () =>
      saveProcessDraft(
        {
          name,
          objective,
          entityId,
          ownerId,
          cadence,
          clauseIds: selectedIds,
          controls: suggestion.controls,
          evidence: suggestion.evidence,
          answers,
        },
        me.name,
      ),
    onSuccess: (draft) => {
      queryClient.setQueryData<ProcessDraft[]>(["qms", "clause-process-drafts"], (current) => [
        draft,
        ...(current ?? []),
      ]);
      setActiveDraft(draft.id);
      toast.success(`${draft.id} saved for owner review`);
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Could not save draft"),
  });

  function toggleClause(id: string) {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
    setGenerated(false);
    setActiveDraft(null);
  }

  function generate() {
    if (!selectedIds.length) {
      toast.error("Select at least one clause to build a process");
      return;
    }
    setName(suggestion.name);
    setObjective(suggestion.objective);
    setAnswers(suggestion.answers);
    setGenerated(true);
    setActiveDraft(null);
    document
      .getElementById("process-draft")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function useTemplate(template: ProcessTemplate) {
    const templateSuggestion = buildProcessSuggestion(template.clauseIds);
    setSelectedIds(template.clauseIds);
    setName(template.name);
    setObjective(template.description);
    setAnswers(templateSuggestion.answers);
    setGenerated(true);
    setActiveDraft(null);
    setWorkspaceTab("builder");
    toast.success(`${template.id} loaded with ${template.clauseIds.length} mapped clauses`);
    requestAnimationFrame(() =>
      document
        .getElementById("process-draft")
        ?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  }

  function updateAnswer(clauseId: string, question: string, patch: Partial<ClauseAnswer>) {
    setAnswers((current) =>
      current.map((item) =>
        item.clauseId === clauseId && item.question === question ? { ...item, ...patch } : item,
      ),
    );
  }

  function openDraft(draft: ProcessDraft) {
    setSelectedIds(draft.clauseIds);
    setName(draft.name);
    setObjective(draft.objective);
    setEntityId(draft.entityId);
    setOwnerId(draft.ownerId);
    setCadence(draft.cadence);
    setAnswers(draft.answers);
    setGenerated(true);
    setActiveDraft(draft.id);
    document
      .getElementById("process-draft")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-5">
      <Breadcrumbs
        items={[
          { label: "Quality Management", to: "/qms/documents" },
          { label: "Control Library" },
        ]}
      />
      <header className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
            <LibraryBig className="size-4" /> Governed content · framework mapping
          </div>
          <h1 className="mt-1 text-2xl font-semibold">Control Library</h1>
          <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
            Maintain approved requirement clauses and reusable process templates, then assemble
            mapped controls, readiness questions and evidence requests.
          </p>
        </div>
        <div className="rounded-lg border bg-surface px-3 py-2 text-xs text-muted-foreground">
          <span className="font-semibold text-foreground">{draftCount}</span> saved process drafts
        </div>
      </header>

      <div className="rounded-xl border border-attention/30 bg-attention-soft/50 px-4 py-3 text-xs leading-5 text-foreground">
        Demo clause summaries are product-written guidance. The selected edition and applicability
        must be checked against an authorised source before any process is approved. IATF 16949 is
        outside the seeded restaurant organisation’s usual scope.
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <LibraryMetric
          icon={BookOpenText}
          label="Library clauses"
          value={clauses.length}
          hint="Mapped across four frameworks"
        />
        <LibraryMetric
          icon={ShieldCheck}
          label="Approved language"
          value={clauses.filter((clause) => clause.status === "Approved").length}
          hint="Available for process assembly"
          tone="compliant"
        />
        <LibraryMetric
          icon={Clock3}
          label="Review due"
          value={clauses.filter((clause) => clause.status === "Review due").length}
          hint="Owner action required"
          tone="attention"
        />
        <LibraryMetric
          icon={Files}
          label="Process templates"
          value={catalogQuery.data?.templates.length ?? 0}
          hint={`${catalogQuery.data?.templates.filter((template) => template.status === "Published").length ?? 0} published`}
        />
      </div>

      <Tabs value={workspaceTab} onValueChange={setWorkspaceTab}>
        <TabsList className="h-auto w-full justify-start overflow-x-auto bg-muted/70 p-1 sm:w-auto">
          <TabsTrigger value="library" className="gap-2">
            <LibraryBig className="size-3.5" /> Clause library
          </TabsTrigger>
          <TabsTrigger value="templates" className="gap-2">
            <Files className="size-3.5" /> Process templates
          </TabsTrigger>
          <TabsTrigger value="builder" className="gap-2">
            <Workflow className="size-3.5" /> Process builder
          </TabsTrigger>
        </TabsList>

        <TabsContent value="library" className="mt-4">
          <ClauseLibraryView
            clauses={clauses}
            templates={catalogQuery.data?.templates ?? []}
            framework={framework}
            search={search}
            loading={catalogQuery.isPending}
            onFrameworkChange={setFramework}
            onSearchChange={setSearch}
            onUseClause={(id) => {
              setSelectedIds((current) => (current.includes(id) ? current : [...current, id]));
              setGenerated(false);
              setWorkspaceTab("builder");
            }}
          />
        </TabsContent>

        <TabsContent value="templates" className="mt-4">
          <TemplateLibraryView
            templates={catalogQuery.data?.templates ?? []}
            clauses={clauses}
            loading={catalogQuery.isPending}
            onUse={useTemplate}
          />
        </TabsContent>

        <TabsContent value="builder" className="mt-4 space-y-5">
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(390px,.75fr)]">
            <section className="enterprise-panel overflow-hidden">
              <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-sm font-semibold">1 · Choose clauses</h2>
                  <p className="text-xs text-muted-foreground">Select from four demo frameworks.</p>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
                  <Input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search clause or topic"
                    aria-label="Search clauses"
                    className="pl-9"
                  />
                </div>
              </div>
              <div
                className="flex gap-2 overflow-x-auto border-b p-3"
                aria-label="Framework filter"
              >
                <FilterButton active={framework === "all"} onClick={() => setFramework("all")}>
                  All frameworks
                </FilterButton>
                {demoFrameworks.map((item) => (
                  <FilterButton
                    key={item.id}
                    active={framework === item.id}
                    onClick={() => setFramework(item.id)}
                  >
                    {item.label}
                  </FilterButton>
                ))}
              </div>
              {catalogQuery.isPending ? (
                <div className="space-y-3 p-4">
                  {[1, 2, 3].map((item) => (
                    <Skeleton key={item} className="h-28 rounded-xl" />
                  ))}
                </div>
              ) : catalogQuery.isError ? (
                <div className="p-8 text-center text-sm text-critical">
                  Could not load the clause catalogue.{" "}
                  <Button variant="link" onClick={() => void catalogQuery.refetch()}>
                    Retry
                  </Button>
                </div>
              ) : filteredClauses.length === 0 ? (
                <div className="p-10 text-center text-sm text-muted-foreground">
                  No matching clauses. Try a different framework or search term.
                </div>
              ) : (
                <div className="grid max-h-[720px] gap-2 overflow-y-auto p-3 sm:grid-cols-2">
                  {filteredClauses.map((clause) => {
                    const frameworkInfo = demoFrameworks.find(
                      (item) => item.id === clause.framework,
                    )!;
                    const selected = selectedIds.includes(clause.id);
                    return (
                      <article
                        key={clause.id}
                        className={`rounded-xl border p-4 transition-colors ${selected ? "border-primary bg-primary-soft/60" : "bg-surface hover:border-primary/40"}`}
                      >
                        <div className="flex items-start gap-3">
                          <button
                            type="button"
                            aria-label={`${selected ? "Remove" : "Select"} ${frameworkInfo.label} ${clause.reference}`}
                            aria-pressed={selected}
                            onClick={() => toggleClause(clause.id)}
                            className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${selected ? "border-primary bg-primary text-primary-foreground" : "border-border-strong bg-background"}`}
                          >
                            {selected && <Check className="size-3.5" />}
                          </button>
                          <div className="min-w-0 flex-1">
                            <button
                              type="button"
                              onClick={() => toggleClause(clause.id)}
                              className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <span className="font-mono text-[11px] font-semibold text-primary">
                                {frameworkInfo.label} {frameworkInfo.edition} · {clause.reference}
                              </span>
                              <span className="mt-1 block text-sm font-semibold">
                                {clause.title}
                              </span>
                            </button>
                            <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                              {clause.summary}
                            </p>
                            <div className="mt-3 flex items-center justify-between gap-2">
                              <span className="rounded-full border bg-surface px-2 py-0.5 text-[10px]">
                                {clause.processArea}
                              </span>
                              <a
                                href={clause.sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[10px] font-medium text-primary hover:underline"
                                aria-label={`Open source for ${clause.id} in a new tab`}
                              >
                                Source <ExternalLink className="size-3" />
                              </a>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            <aside className="space-y-4">
              <Panel
                title={
                  <span className="flex items-center gap-2">
                    <ListFilter className="size-4 text-primary" /> 2 · Selection & mapping
                  </span>
                }
              >
                {selectedClauses.length ? (
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {selectedClauses.map((clause) => (
                        <button
                          key={clause.id}
                          onClick={() => toggleClause(clause.id)}
                          aria-label={`Remove ${clause.id}`}
                          className="inline-flex items-center gap-1 rounded-full border bg-muted/35 px-2.5 py-1 text-[11px] hover:border-critical/40"
                        >
                          {clause.id} <X className="size-3" />
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <Stat value={selectedClauses.length} label="Clauses" />
                      <Stat value={suggestion.controls.length} label="Controls" />
                      <Stat value={suggestion.evidence.length} label="Evidence types" />
                    </div>
                    {suggestion.areas.length > 1 && (
                      <div className="rounded-lg border border-primary/20 bg-primary-soft/40 p-3 text-xs leading-5">
                        Shared controls are deduplicated. Review each selected requirement
                        separately in the Q&A checklist.
                      </div>
                    )}
                    {selectedClauses.some((clause) => clause.framework === "iatf") && (
                      <div className="rounded-lg border border-attention/30 bg-attention-soft/40 p-3 text-xs">
                        IATF applicability needs confirmation for this entity before activation.
                      </div>
                    )}
                    <Button onClick={generate} className="w-full">
                      {generated ? "Refresh prefilled process" : "Auto-fill process draft"}
                      <ArrowRight className="size-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="py-9 text-center text-sm text-muted-foreground">
                    <ClipboardList className="mx-auto mb-2 size-7 opacity-50" />
                    Choose one or more clauses to map a process.
                  </div>
                )}
              </Panel>
              <Panel
                title={
                  <span className="flex items-center gap-2">
                    <FileCheck2 className="size-4 text-compliant" /> Applied draft processes
                  </span>
                }
              >
                {draftsQuery.isPending ? (
                  <Skeleton className="h-16" />
                ) : draftCount ? (
                  <div className="max-h-60 space-y-2 overflow-y-auto">
                    {draftsQuery.data?.map((draft) => (
                      <button
                        key={`${draft.id}-${draft.createdAt}`}
                        onClick={() => openDraft(draft)}
                        className="w-full rounded-lg border p-3 text-left hover:border-primary/40"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-semibold text-primary">
                            {draft.id}
                          </span>
                          <span className="text-[10px] text-muted-foreground">{draft.status}</span>
                        </div>
                        <div className="mt-1 text-sm font-medium">{draft.name}</div>
                        <div className="mt-1 text-[11px] text-muted-foreground">
                          {draft.clauseIds.length} clauses · {draft.evidence.length} evidence types
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Applied drafts will appear here with their clause mappings and owner review
                    state.
                  </p>
                )}
              </Panel>
            </aside>
          </div>

          <section id="process-draft" className="enterprise-panel scroll-mt-20 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
              <div>
                <h2 className="text-sm font-semibold">3 · Review and apply process</h2>
                <p className="text-xs text-muted-foreground">
                  Prefilled values are editable before saving.
                </p>
              </div>
              <span className="rounded-full border bg-muted/40 px-2.5 py-1 text-[10px] font-semibold text-muted-foreground">
                {activeDraft ?? "New draft"} · Owner review required
              </span>
            </div>
            {!generated ? (
              <div className="grid min-h-48 place-items-center p-8 text-center text-sm text-muted-foreground">
                <div>
                  <Sparkles className="mx-auto mb-2 size-6 text-primary" />
                  Select clauses and choose Auto-fill process draft to begin.
                </div>
              </div>
            ) : (
              <div className="space-y-6 p-4 sm:p-6">
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  <div className="space-y-1.5 md:col-span-2">
                    <Label htmlFor="process-name">Process name</Label>
                    <Input
                      id="process-name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Entity</Label>
                    <Select value={entityId} onValueChange={setEntityId}>
                      <SelectTrigger aria-label="Process entity">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {catalogQuery.data?.entities.map((entity) => (
                          <SelectItem key={entity.id} value={entity.id}>
                            {entity.shortName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Review cadence</Label>
                    <Select
                      value={cadence}
                      onValueChange={(value) => setCadence(value as ProcessDraft["cadence"])}
                    >
                      <SelectTrigger aria-label="Review cadence">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {["Monthly", "Quarterly", "Six-monthly", "Annually"].map((value) => (
                          <SelectItem key={value} value={value}>
                            {value}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5 md:col-span-2 xl:col-span-3">
                    <Label htmlFor="process-objective">Process objective</Label>
                    <Textarea
                      id="process-objective"
                      value={objective}
                      onChange={(event) => setObjective(event.target.value)}
                      className="min-h-20"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Accountable owner</Label>
                    <Select value={ownerId} onValueChange={setOwnerId}>
                      <SelectTrigger aria-label="Accountable owner">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {catalogQuery.data?.people.map((person) => (
                          <SelectItem key={person.id} value={person.id}>
                            {person.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid gap-4 lg:grid-cols-2">
                  <Panel
                    title={
                      <span className="flex items-center gap-2">
                        <ShieldCheck className="size-4 text-primary" /> Proposed controls
                      </span>
                    }
                  >
                    <ol className="space-y-2">
                      {suggestion.controls.map((control, index) => (
                        <li key={control} className="flex gap-2 text-sm">
                          <span className="font-mono text-xs text-primary">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          {control}
                        </li>
                      ))}
                    </ol>
                  </Panel>
                  <Panel
                    title={
                      <span className="flex items-center gap-2">
                        <FileCheck2 className="size-4 text-compliant" /> Evidence requests
                      </span>
                    }
                  >
                    <ul className="space-y-2">
                      {suggestion.evidence.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-sm">
                          <Check className="mt-0.5 size-3.5 shrink-0 text-compliant" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </Panel>
                </div>
                <div className="rounded-xl border">
                  <div className="flex items-center gap-2 border-b bg-muted/25 px-4 py-3 text-sm font-semibold">
                    <CircleHelp className="size-4 text-primary" /> Q&A readiness checklist{" "}
                    <span className="ml-auto text-xs font-normal text-muted-foreground">
                      {answers.filter((item) => item.answer !== "unanswered").length}/
                      {answers.length} answered
                    </span>
                  </div>
                  <div className="divide-y">
                    {answers.map((item) => (
                      <div
                        key={`${item.clauseId}-${item.question}`}
                        className="grid gap-3 p-4 lg:grid-cols-[minmax(0,1fr)_180px_minmax(0,.8fr)] lg:items-center"
                      >
                        <div>
                          <div className="font-mono text-[10px] font-semibold text-primary">
                            {item.clauseId}
                          </div>
                          <p className="mt-1 text-sm">{item.question}</p>
                        </div>
                        <Select
                          value={item.answer}
                          onValueChange={(answer) =>
                            updateAnswer(item.clauseId, item.question, {
                              answer: answer as ClauseAnswer["answer"],
                            })
                          }
                        >
                          <SelectTrigger aria-label={`Answer: ${item.question}`}>
                            <SelectValue placeholder="Select answer" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="unanswered">Not assessed</SelectItem>
                            {answerLabels.map((answer) => (
                              <SelectItem key={answer.value} value={answer.value}>
                                {answer.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Input
                          value={item.note}
                          onChange={(event) =>
                            updateAnswer(item.clauseId, item.question, { note: event.target.value })
                          }
                          placeholder="Evidence or gap note"
                          aria-label={`Note: ${item.question}`}
                        />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                  <p className="max-w-2xl text-xs leading-5 text-muted-foreground">
                    Applying saves a draft with selected clauses, Q&A responses, controls and
                    evidence requirements. The owner must confirm applicability and approve through
                    the normal workflow.
                  </p>
                  <Button
                    disabled={mutation.isPending || !name.trim() || !objective.trim()}
                    onClick={() => mutation.mutate()}
                  >
                    <Plus className="size-4" />
                    {mutation.isPending ? "Applying…" : "Apply as process draft"}
                  </Button>
                </div>
              </div>
            )}
          </section>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <ChevronDown className="size-3.5" /> Next: review evidence coverage in the{" "}
            <Link
              to="/evidence"
              search={{ filter: undefined }}
              className="font-medium text-primary hover:underline"
            >
              Evidence Vault
            </Link>
            .
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ClauseLibraryView({
  clauses,
  templates,
  framework,
  search,
  loading,
  onFrameworkChange,
  onSearchChange,
  onUseClause,
}: {
  clauses: DemoClause[];
  templates: ProcessTemplate[];
  framework: FrameworkId | "all";
  search: string;
  loading: boolean;
  onFrameworkChange: (value: FrameworkId | "all") => void;
  onSearchChange: (value: string) => void;
  onUseClause: (id: string) => void;
}) {
  const filtered = clauses.filter((clause) => {
    if (framework !== "all" && clause.framework !== framework) return false;
    const haystack = [
      clause.id,
      clause.title,
      clause.summary,
      clause.processArea,
      clause.owner,
      ...clause.tags,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(search.trim().toLowerCase());
  });

  return (
    <section className="enterprise-panel overflow-hidden">
      <div className="flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-sm font-semibold">Approved requirement language</h2>
          <p className="text-xs text-muted-foreground">
            Search, review ownership and see downstream template impact before using a clause.
          </p>
        </div>
        <div className="relative w-full lg:w-80">
          <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search title, tag, owner or reference"
            aria-label="Search the clause library"
            className="pl-9"
          />
        </div>
      </div>
      <div className="flex gap-2 overflow-x-auto border-b p-3" aria-label="Framework filter">
        <FilterButton active={framework === "all"} onClick={() => onFrameworkChange("all")}>
          All frameworks
        </FilterButton>
        {demoFrameworks.map((item) => (
          <FilterButton
            key={item.id}
            active={framework === item.id}
            onClick={() => onFrameworkChange(item.id)}
          >
            {item.label}
          </FilterButton>
        ))}
      </div>
      {loading ? (
        <div className="space-y-2 p-4">
          {[1, 2, 3, 4].map((item) => (
            <Skeleton key={item} className="h-20 rounded-lg" />
          ))}
        </div>
      ) : filtered.length ? (
        <div className="divide-y">
          {filtered.map((clause) => {
            const frameworkInfo = demoFrameworks.find((item) => item.id === clause.framework)!;
            const usedBy = templates.filter((template) => template.clauseIds.includes(clause.id));
            return (
              <article
                key={clause.id}
                className="grid gap-4 p-4 transition-colors hover:bg-muted/20 lg:grid-cols-[minmax(260px,1.35fr)_minmax(150px,.65fr)_110px_140px_auto] lg:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold text-primary">
                      {frameworkInfo.label} · {clause.reference}
                    </span>
                    <Badge variant="outline" className="px-1.5 py-0 text-[10px]">
                      {clause.position}
                    </Badge>
                  </div>
                  <h3 className="mt-1 text-sm font-semibold">{clause.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
                    {clause.summary}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {clause.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="rounded bg-muted px-1.5 py-0.5 text-[10px]">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
                    Owner
                  </div>
                  <div className="mt-1 text-xs font-medium">{clause.owner}</div>
                  <div className="mt-2 text-[10px] text-muted-foreground">
                    v{clause.version} · Review {clause.nextReview}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
                    Used in
                  </div>
                  <div className="mt-1 text-sm font-semibold">{usedBy.length} templates</div>
                  <div className="mt-1 truncate text-[10px] text-muted-foreground">
                    {usedBy.map((template) => template.id).join(", ") || "Not yet mapped"}
                  </div>
                </div>
                <div>
                  <StatusPill status={clause.status} />
                  <a
                    href={clause.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 flex items-center gap-1 text-[10px] font-medium text-primary hover:underline"
                  >
                    Authoritative source <ExternalLink className="size-3" />
                  </a>
                </div>
                <Button size="sm" variant="outline" onClick={() => onUseClause(clause.id)}>
                  Add to builder
                </Button>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="p-12 text-center text-sm text-muted-foreground">
          No clauses match the current filters.
        </div>
      )}
    </section>
  );
}

function TemplateLibraryView({
  templates,
  clauses,
  loading,
  onUse,
}: {
  templates: ProcessTemplate[];
  clauses: DemoClause[];
  loading: boolean;
  onUse: (template: ProcessTemplate) => void;
}) {
  if (loading) {
    return (
      <div className="grid gap-3 md:grid-cols-2">
        {[1, 2, 3, 4].map((item) => (
          <Skeleton key={item} className="h-64 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {templates.map((template) => {
        const mappedClauses = template.clauseIds
          .map((id) => clauses.find((clause) => clause.id === id))
          .filter((clause): clause is DemoClause => Boolean(clause));
        const reviewDue = mappedClauses.filter((clause) => clause.status === "Review due").length;
        return (
          <article key={template.id} className="enterprise-panel overflow-hidden">
            <div className="border-b bg-muted/20 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-mono text-[11px] font-semibold text-primary">
                    {template.id} · v{template.version}
                  </div>
                  <h2 className="mt-1 text-lg font-semibold">{template.name}</h2>
                </div>
                <StatusPill status={template.status} />
              </div>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{template.description}</p>
            </div>
            <div className="space-y-4 p-5">
              <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                <span className="rounded-md border px-2 py-1">Owner · {template.owner}</span>
                <span className="rounded-md border px-2 py-1">
                  <Clock3 className="mr-1 inline size-3" /> {template.estimatedMinutes} min setup
                </span>
                <span className="rounded-md border px-2 py-1">Updated {template.updatedAt}</span>
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between text-xs font-medium">
                  <span>Mapped clauses</span>
                  <span className="text-muted-foreground">{mappedClauses.length}</span>
                </div>
                <div className="space-y-2">
                  {mappedClauses.map((clause) => (
                    <div
                      key={clause.id}
                      className="flex items-center justify-between rounded-lg border p-2.5"
                    >
                      <div>
                        <div className="font-mono text-[10px] font-semibold text-primary">
                          {clause.id}
                        </div>
                        <div className="text-xs font-medium">{clause.title}</div>
                      </div>
                      <StatusPill status={clause.status} compact />
                    </div>
                  ))}
                </div>
              </div>
              {reviewDue > 0 && (
                <div className="rounded-lg border border-attention/30 bg-attention-soft/40 p-3 text-xs leading-5">
                  {reviewDue} mapped clause{reviewDue > 1 ? "s are" : " is"} due for owner review.
                  Confirm applicability before publishing this process.
                </div>
              )}
              <Button className="w-full" onClick={() => onUse(template)}>
                <Workflow className="size-4" />
                {template.status === "Draft" ? "Preview draft in builder" : "Use template"}
              </Button>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function StatusPill({ status, compact = false }: { status: string; compact?: boolean }) {
  const approved = status === "Approved" || status === "Published";
  const draft = status === "Draft";
  return (
    <span
      className={`inline-flex items-center rounded-full border font-semibold ${compact ? "px-2 py-0.5 text-[9px]" : "px-2.5 py-1 text-[10px]"} ${
        approved
          ? "border-compliant/30 bg-compliant-soft text-compliant"
          : draft
            ? "border-border bg-muted text-muted-foreground"
            : "border-attention/30 bg-attention-soft text-attention-foreground"
      }`}
    >
      {status}
    </span>
  );
}

function LibraryMetric({
  icon: Icon,
  label,
  value,
  hint,
  tone = "default",
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  hint: string;
  tone?: "default" | "compliant" | "attention";
}) {
  const valueClass =
    tone === "compliant"
      ? "text-compliant"
      : tone === "attention"
        ? "text-attention-foreground"
        : "text-foreground";
  return (
    <div className="enterprise-panel p-4">
      <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <Icon className="size-3.5" /> {label}
      </div>
      <div className={`mt-2 text-3xl font-semibold tracking-tight ${valueClass}`}>{value}</div>
      <div className="mt-1 text-xs text-muted-foreground">{hint}</div>
    </div>
  );
}

function FilterButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${active ? "border-primary bg-primary text-primary-foreground" : "bg-surface text-muted-foreground hover:border-primary/40 hover:text-foreground"}`}
    >
      {children}
    </button>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-lg border bg-muted/20 px-2 py-2">
      <div className="text-lg font-semibold">{value}</div>
      <div className="text-[10px] text-muted-foreground">{label}</div>
    </div>
  );
}
