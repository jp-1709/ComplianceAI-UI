import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Factory,
  HeartPulse,
  Landmark,
  LockKeyhole,
  Mail,
  MapPin,
  Moon,
  Network,
  Rocket,
  Scale,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
  WalletCards,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppState } from "@/lib/app-state";

const setupSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name"),
  organisation: z.string().trim().min(2, "Enter your organisation"),
  email: z.string().trim().email("Enter a valid work email"),
  password: z.string().min(8, "Use at least 8 characters"),
  companyType: z.string().min(1, "Select a company type"),
  industry: z.string().min(1, "Select an industry"),
  turnover: z.string().min(1, "Select annual turnover"),
  headcount: z.string().min(1, "Select employee headcount"),
  primaryState: z.string().min(1, "Select a primary state or UT"),
  locationCount: z.string().min(1, "Enter your number of locations"),
  modules: z.array(z.string()).min(1, "Select at least one compliance domain"),
  terms: z.boolean().refine(Boolean, "Accept the terms to launch your workspace"),
});

export type SignupSetupValues = z.infer<typeof setupSchema>;

const steps = [
  { title: "Company type", caption: "Organisation profile" },
  { title: "Industry", caption: "Applicability context" },
  { title: "Scale & location", caption: "Threshold rules" },
  { title: "Compliance scope", caption: "Modules to activate" },
  { title: "Review & launch", caption: "Confirm setup" },
];

const companyTypes = [
  ["listed", "Listed company", "Publicly traded Indian entity", Landmark],
  ["private", "Private limited", "Privately held company", Building2],
  ["llp", "LLP / partnership / Subsidiary", "Partnership or limited liability partnership", Users],
  ["group", "Conglomerate", "Multi-entity business group", Network],
  // ["subsidiary", "Subsidiary / JV", "Indian or foreign-controlled entity", WalletCards],
  ["psu", "PSU / government", "Public-sector or government entity", ShieldCheck],
  ["ngo", "Non for Profit / society / trust", "Non-profit or charitable organisation", HeartPulse],
  ["limited", "Limited company", "Non-Listed company", Building2],
  ["Proprietorship", "Proprietorship", "Sole proprietorship business", Factory],
  ["Cooperative", "Cooperative", "Cooperative society or organisation", Users],
] as const;

const industries = [
  ["manufacturing", "Manufacturing", "Factories, plants and production", Factory],
  ["pharma", "Pharma & life sciences", "GxP and regulated products", HeartPulse],
  ["infrastructure", "Infrastructure", "Projects and construction", Building2],
  ["bfsi", "BFSI", "Banking, finance and insurance", Landmark],
  ["it", "IT & ITeS", "Technology and business services", Network],
  ["healthcare", "Healthcare", "Hospitals and care providers", HeartPulse],
  ["energy", "Energy & power", "Generation and utilities", Factory],
  ["retail", "FMCG & retail", "Consumer products and locations", WalletCards],
  ["logistics", "Logistics & transport", "Warehousing and mobility", MapPin],
  ["mining", "Mining & metals", "Extraction and processing", Factory],
  ["education", "Education", "Institutions and campuses", Users],
  ["other", "Other", "Configure a tailored baseline", Scale],
] as const;

const turnoverOptions = [
  "< ₹5 Cr",
  "₹5–25 Cr",
  "₹25–100 Cr",
  "₹100–500 Cr",
  "₹500–1,000 Cr",
  "> ₹1,000 Cr",
];
const headcountOptions = ["< 10", "10–50", "50–250", "250–1,000", "1,000–5,000", "> 5,000"];
const states = [
  "Maharashtra",
  "Karnataka",
  "Tamil Nadu",
  "Gujarat",
  "Delhi NCR",
  "Telangana",
  "West Bengal",
  "Rajasthan",
  "Uttar Pradesh",
  "Haryana",
  "Punjab",
  "Madhya Pradesh",
];
const modules = [
  ["labour", "Labour & HR", "PF, ESI, POSH and registers"],
  ["tax", "Tax & GST", "GST, TDS and reconciliation"],
  ["secretarial", "Statutory / MCA", "Companies Act and MCA filings"],
  ["environment", "Environment", "CPCB/SPCB and monitoring"],
  ["audit", "Audit & internal", "Programmes, findings and assurance"],
  ["risk", "Risk & GRC", "Enterprise risks and controls"],
  ["esg", "ESG / BRSR", "Disclosure and sustainability"],
  ["legal", "Legal cases", "Matters, notices and actions"],
  ["training", "Training", "Awareness and competency tasks"],
  ["vendor", "Vendor compliance", "Contractor and supplier controls"],
  ["safety", "Safety & inspections", "Incidents and inspections"],
  ["permits", "Permits & licences", "Renewals and conditions"],
] as const;

const stepFields: Array<Array<keyof SignupSetupValues>> = [
  ["name", "organisation", "email", "password", "companyType"],
  ["industry"],
  ["turnover", "headcount", "primaryState", "locationCount"],
  ["modules"],
  ["terms"],
];

export function SignupOnboarding({
  onBackToSignIn,
  onLaunch,
  launching,
}: {
  onBackToSignIn: () => void;
  onLaunch: (values: SignupSetupValues) => void;
  launching: boolean;
}) {
  const app = useAppState();
  const [step, setStep] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const form = useForm<SignupSetupValues>({
    resolver: zodResolver(setupSchema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      organisation: "",
      email: "",
      password: "",
      companyType: "",
      industry: "",
      turnover: "",
      headcount: "",
      primaryState: "",
      locationCount: "1",
      modules: ["labour", "tax", "secretarial", "risk", "audit", "permits"],
      terms: false,
    },
  });
  const values = form.watch();
  const selectedIndustry = industries.find(([id]) => id === values.industry)?.[1];
  const selectedCompanyType = companyTypes.find(([id]) => id === values.companyType)?.[1];
  const selectedModuleNames = modules
    .filter(([id]) => values.modules.includes(id))
    .map(([, label]) => label);
  const preview = useMemo(() => {
    const scaleFactor = Math.max(1, Math.min(6, headcountOptions.indexOf(values.headcount) + 1));
    return {
      obligations: 92 + values.modules.length * 18 + scaleFactor * 7,
      acts: 8 + values.modules.length * 2,
      deadlines: 12 + values.modules.length * 4,
      entities: Math.max(1, Number(values.locationCount) || 1),
    };
  }, [values.headcount, values.locationCount, values.modules.length]);

  const choose = <K extends keyof SignupSetupValues>(field: K, value: SignupSetupValues[K]) => {
    form.setValue(field, value, { shouldDirty: true, shouldValidate: true });
  };

  const next = async () => {
    const valid = await form.trigger(stepFields[step], { shouldFocus: true });
    if (valid) setStep((current) => Math.min(4, current + 1));
  };

  const toggleModule = (id: string) => {
    choose(
      "modules",
      values.modules.includes(id)
        ? values.modules.filter((item) => item !== id)
        : [...values.modules, id],
    );
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b bg-surface/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1500px] items-center justify-between px-4 sm:px-8">
          <button
            className="flex items-center gap-3 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={onBackToSignIn}
          >
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
              <ShieldCheck className="size-5" />
            </span>
            <span>
              <span className="block text-sm font-semibold leading-4">Quantbit</span>
              <span className="text-[9px] uppercase tracking-[0.22em] text-muted-foreground">
                Compliance AI
              </span>
            </span>
          </button>
          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-muted-foreground sm:inline">
              Already have a workspace?
            </span>
            <Button variant="ghost" size="sm" onClick={onBackToSignIn}>
              Sign in
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full"
              aria-label="Toggle theme"
              onClick={() => app.setDark(!app.dark)}
            >
              {app.dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] px-4 py-6 sm:px-8 sm:py-8">
        <div className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-purple-500/20 bg-purple-500/10 px-2.5 py-1 text-[11px] font-semibold text-purple-600 dark:text-purple-300">
              <Sparkles className="size-3" /> Guided workspace configuration
            </div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Build your compliance operating system
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
              Tell us how your organisation operates. We’ll prepare a reviewable baseline—your team
              remains in control of every approval.
            </p>
          </div>
          <div className="text-xs text-muted-foreground">
            Setup progress{" "}
            <span className="ml-2 font-semibold text-foreground">
              {Math.round(((step + 1) / 5) * 100)}%
            </span>
          </div>
        </div>

        <nav
          aria-label="Account setup progress"
          className="mb-6 overflow-x-auto rounded-xl border bg-surface p-2"
        >
          <ol className="grid min-w-[760px] grid-cols-5 gap-1">
            {steps.map((item, index) => {
              const complete = index < step;
              const active = index === step;
              return (
                <li key={item.title}>
                  <button
                    type="button"
                    disabled={index > step}
                    onClick={() => index < step && setStep(index)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition ${active ? "bg-primary-soft" : complete ? "hover:bg-muted/60" : "opacity-55"}`}
                    aria-current={active ? "step" : undefined}
                  >
                    <span
                      className={`grid size-8 shrink-0 place-items-center rounded-full border text-xs font-semibold ${complete ? "border-teal-500 bg-teal-500 text-white" : active ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground"}`}
                    >
                      {complete ? <Check className="size-4" /> : index + 1}
                    </span>
                    <span>
                      <span
                        className={`block text-xs font-semibold ${active ? "text-primary" : ""}`}
                      >
                        {item.title}
                      </span>
                      <span className="block text-[10px] text-muted-foreground">
                        {item.caption}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <form onSubmit={form.handleSubmit(onLaunch)}>
          <section
            key={step}
            className="auth-card-enter overflow-hidden rounded-2xl border bg-surface"
          >
            <div className="border-b bg-gradient-to-r from-primary-soft/80 via-surface to-surface px-5 py-5 sm:px-8">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
                Step {step + 1} of 5
              </p>
              <h2 className="mt-1 text-xl font-semibold">{steps[step].title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {
                  [
                    "Set up the workspace owner and choose your organisation’s legal structure.",
                    "Select your primary industry so applicability can be tailored for review.",
                    "Add the thresholds and location context that drive Indian compliance rules.",
                    "Choose the domains you want governed from day one.",
                    "Confirm the proposed configuration before launching your secure workspace.",
                  ][step]
                }
              </p>
            </div>

            <div className="min-h-[420px] p-5 sm:p-8">
              {step === 0 && (
                <div className="grid gap-8 xl:grid-cols-[minmax(0,.85fr)_minmax(0,1.15fr)]">
                  <div className="grid content-start gap-4 sm:grid-cols-2">
                    <Field label="Full name" error={form.formState.errors.name?.message}>
                      <Input
                        autoComplete="name"
                        placeholder="Priya Sharma"
                        {...form.register("name")}
                      />
                    </Field>
                    <Field label="Organisation" error={form.formState.errors.organisation?.message}>
                      <Input
                        autoComplete="organization"
                        placeholder="Your organisation"
                        {...form.register("organisation")}
                      />
                    </Field>
                    <Field label="Work email" error={form.formState.errors.email?.message}>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 size-4 text-muted-foreground" />
                        <Input
                          className="pl-9"
                          type="email"
                          autoComplete="email"
                          placeholder="name@company.com"
                          {...form.register("email")}
                        />
                      </div>
                    </Field>
                    <Field label="Create password" error={form.formState.errors.password?.message}>
                      <div className="relative">
                        <LockKeyhole className="absolute left-3 top-3 size-4 text-muted-foreground" />
                        <Input
                          className="px-9"
                          type={showPassword ? "text" : "password"}
                          autoComplete="new-password"
                          {...form.register("password")}
                        />
                        <button
                          type="button"
                          className="absolute right-2.5 top-2.5 rounded p-0.5 text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                          onClick={() => setShowPassword((value) => !value)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                          {showPassword ? (
                            <EyeOff className="size-4" />
                          ) : (
                            <Eye className="size-4" />
                          )}
                        </button>
                      </div>
                    </Field>
                    <p className="col-span-full rounded-lg border bg-muted/25 px-3 py-2.5 text-xs text-muted-foreground">
                      <ShieldCheck className="mr-1.5 inline size-3.5 text-teal-600" />
                      You’ll be the initial System Admin. Roles and entity access can be delegated
                      after launch.
                    </p>
                  </div>
                  <ChoiceGrid
                    label="Legal structure"
                    error={form.formState.errors.companyType?.message}
                    columns="sm:grid-cols-2 xl:grid-cols-3"
                  >
                    {companyTypes.map(([id, label, description, Icon]) => (
                      <ChoiceCard
                        key={id}
                        selected={values.companyType === id}
                        onClick={() => choose("companyType", id)}
                        icon={<Icon className="size-5" />}
                        title={label}
                        description={description}
                      />
                    ))}
                  </ChoiceGrid>
                </div>
              )}

              {step === 1 && (
                <ChoiceGrid
                  label="Primary industry"
                  error={form.formState.errors.industry?.message}
                  columns="sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                >
                  {industries.map(([id, label, description, Icon]) => (
                    <ChoiceCard
                      key={id}
                      selected={values.industry === id}
                      onClick={() => choose("industry", id)}
                      icon={<Icon className="size-5" />}
                      title={label}
                      description={description}
                    />
                  ))}
                </ChoiceGrid>
              )}

              {step === 2 && (
                <div className="grid gap-8 lg:grid-cols-3">
                  <ChoiceGrid
                    label="Annual turnover"
                    error={form.formState.errors.turnover?.message}
                    columns="grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"
                  >
                    {turnoverOptions.map((item) => (
                      <ChoicePill
                        key={item}
                        selected={values.turnover === item}
                        onClick={() => choose("turnover", item)}
                      >
                        {item}
                      </ChoicePill>
                    ))}
                  </ChoiceGrid>
                  <ChoiceGrid
                    label="Employee headcount"
                    error={form.formState.errors.headcount?.message}
                    columns="grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"
                  >
                    {headcountOptions.map((item) => (
                      <ChoicePill
                        key={item}
                        selected={values.headcount === item}
                        onClick={() => choose("headcount", item)}
                      >
                        {item}
                      </ChoicePill>
                    ))}
                  </ChoiceGrid>
                  <div className="space-y-5">
                    <ChoiceGrid
                      label="Primary state / UT"
                      error={form.formState.errors.primaryState?.message}
                      columns="grid-cols-2"
                    >
                      {states.map((item) => (
                        <ChoicePill
                          key={item}
                          selected={values.primaryState === item}
                          onClick={() => choose("primaryState", item)}
                        >
                          {item}
                        </ChoicePill>
                      ))}
                    </ChoiceGrid>
                    <Field
                      label="Operating locations"
                      error={form.formState.errors.locationCount?.message}
                    >
                      <Input
                        type="number"
                        min="1"
                        max="999"
                        inputMode="numeric"
                        {...form.register("locationCount")}
                      />
                    </Field>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <ChoiceGrid
                    label="Compliance domains"
                    error={form.formState.errors.modules?.message}
                    columns="sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                  >
                    {modules.map(([id, label, description]) => (
                      <ChoiceCard
                        key={id}
                        selected={values.modules.includes(id)}
                        onClick={() => toggleModule(id)}
                        icon={
                          values.modules.includes(id) ? (
                            <CheckCircle2 className="size-5" />
                          ) : (
                            <ShieldCheck className="size-5" />
                          )
                        }
                        title={label}
                        description={description}
                      />
                    ))}
                  </ChoiceGrid>
                  <div className="mt-6 flex items-start gap-3 rounded-xl border border-purple-500/20 bg-purple-500/10 p-4 text-sm">
                    <Sparkles className="mt-0.5 size-4 shrink-0 text-purple-600 dark:text-purple-300" />
                    <div>
                      <div className="font-semibold text-purple-700 dark:text-purple-200">
                        AI-assisted recommendation
                      </div>
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">
                        Based on {selectedIndustry || "your industry"} and{" "}
                        {values.primaryState || "your primary state"}, consider Environment, Safety
                        & Inspections, and Permits & Licences. This is a recommendation only; your
                        selection controls the launch scope.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(360px,.72fr)]">
                  <div>
                    <h3 className="text-sm font-semibold">Organisation profile</h3>
                    <dl className="mt-3 overflow-hidden rounded-xl border">
                      {[
                        ["Organisation", values.organisation],
                        ["Company type", selectedCompanyType || "—"],
                        ["Industry", selectedIndustry || "—"],
                        ["Annual turnover", values.turnover],
                        ["Headcount", values.headcount],
                        ["Primary location", values.primaryState],
                        ["Operating locations", values.locationCount],
                        ["Active modules", `${values.modules.length} of ${modules.length}`],
                      ].map(([label, value]) => (
                        <div
                          key={label}
                          className="flex items-center justify-between gap-4 border-b px-4 py-3 text-sm last:border-b-0"
                        >
                          <dt className="text-muted-foreground">{label}</dt>
                          <dd className="text-right font-medium">{value}</dd>
                        </div>
                      ))}
                    </dl>
                    <div className="mt-4 rounded-xl border bg-muted/20 p-4">
                      <div className="text-xs font-semibold">Selected scope</div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {selectedModuleNames.map((item) => (
                          <span
                            key={item}
                            className="rounded-full border bg-surface px-2.5 py-1 text-[11px]"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="rounded-xl border bg-[#0f172a] p-5 text-white">
                      <div className="flex items-center gap-2 text-sm font-semibold">
                        <Sparkles className="size-4 text-purple-300" /> Pre-configuration preview
                      </div>
                      <div className="mt-4 grid grid-cols-2 gap-3">
                        {[
                          ["Obligations mapped", preview.obligations],
                          ["Applicable acts", preview.acts],
                          ["Deadline events", preview.deadlines],
                          ["Entities to configure", preview.entities],
                        ].map(([label, value]) => (
                          <div
                            key={label}
                            className="rounded-lg border border-white/10 bg-white/[.06] p-3"
                          >
                            <div className="text-xl font-semibold">{value}</div>
                            <div className="mt-1 text-[10px] text-slate-400">{label}</div>
                          </div>
                        ))}
                      </div>
                      <p className="mt-4 text-[11px] leading-5 text-slate-300">
                        All mappings are launched as a reviewable baseline. AI cannot approve
                        obligations, sign records, accept risk, close CAPAs or override quorum.
                      </p>
                    </div>
                    <label className="mt-4 flex items-start gap-2 rounded-xl border p-4 text-xs leading-5 text-muted-foreground">
                      <Checkbox
                        checked={values.terms}
                        onCheckedChange={(checked) => choose("terms", checked === true)}
                        className="mt-0.5"
                      />
                      <span>
                        I agree to the Terms of Service and acknowledge the Privacy Policy and AI
                        usage governance policy.
                      </span>
                    </label>
                    {form.formState.errors.terms && (
                      <p className="mt-1 text-xs text-critical">
                        {form.formState.errors.terms.message}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            <footer className="flex items-center justify-between gap-3 border-t bg-muted/15 px-5 py-4 sm:px-8">
              <Button
                type="button"
                variant="outline"
                onClick={step === 0 ? onBackToSignIn : () => setStep((current) => current - 1)}
              >
                <ArrowLeft className="size-4" /> {step === 0 ? "Back to sign in" : "Back"}
              </Button>
              <span className="hidden text-xs text-muted-foreground sm:block">
                Your setup is saved in this session
              </span>
              {step < 4 ? (
                <Button type="button" onClick={() => void next()}>
                  Continue <ArrowRight className="size-4" />
                </Button>
              ) : (
                <Button type="submit" disabled={launching}>
                  {launching ? (
                    <>
                      <span className="size-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />{" "}
                      Preparing workspace…
                    </>
                  ) : (
                    <>
                      Launch compliance workspace <Rocket className="size-4" />
                    </>
                  )}
                </Button>
              )}
            </footer>
          </section>
        </form>
      </main>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-critical">{error}</p>}
    </div>
  );
}

function ChoiceGrid({
  label,
  error,
  columns,
  children,
}: {
  label: string;
  error?: string;
  columns: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <Label>{label}</Label>
        {error && <span className="text-xs text-critical">{error}</span>}
      </div>
      <div className={`grid gap-2.5 ${columns}`}>{children}</div>
    </div>
  );
}

function ChoiceCard({
  selected,
  onClick,
  icon,
  title,
  description,
}: {
  selected: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`group relative min-h-[98px] rounded-xl border p-4 text-left transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${selected ? "border-primary bg-primary-soft ring-1 ring-primary/15" : "bg-background hover:-translate-y-0.5 hover:border-primary/35 hover:bg-muted/20"}`}
    >
      <span
        className={`mb-3 block ${selected ? "text-primary" : "text-muted-foreground group-hover:text-primary"}`}
      >
        {icon}
      </span>
      <span className="block text-sm font-semibold">{title}</span>
      <span className="mt-1 block text-[11px] leading-4 text-muted-foreground">{description}</span>
      {selected && (
        <span className="absolute right-3 top-3 grid size-5 place-items-center rounded-full bg-primary text-primary-foreground">
          <Check className="size-3" />
        </span>
      )}
    </button>
  );
}

function ChoicePill({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${selected ? "border-primary bg-primary-soft text-primary ring-1 ring-primary/10" : "bg-background text-muted-foreground hover:border-primary/35 hover:text-foreground"}`}
    >
      {children}
    </button>
  );
}
