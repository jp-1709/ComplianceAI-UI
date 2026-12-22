import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Fingerprint,
  LockKeyhole,
  Mail,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
} from "lucide-react";
import { useAppState } from "@/lib/app-state";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SignupOnboarding, type SignupSetupValues } from "@/components/auth/SignupOnboarding";

const authSchema = z.object({
  email: z.string().trim().email("Enter a valid work email"),
  password: z.string().min(8, "Use at least 8 characters"),
});

type AuthValues = z.infer<typeof authSchema>;

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — Quantbit Compliance AI" },
      {
        name: "description",
        content: "Secure access to the Quantbit compliance operating system.",
      },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const auth = useAppState();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [showPassword, setShowPassword] = useState(false);
  const form = useForm<AuthValues>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      email: "ananya.rao@kfcindia.demo",
      password: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (values: AuthValues) => {
      await new Promise((resolve) => window.setTimeout(resolve, 650));
      return values;
    },
    onSuccess: (values) => {
      auth.login(values.email);
      toast.success("Welcome back", {
        description: "Your secure compliance workspace is ready.",
      });
      void navigate({ to: "/command-center" });
    },
  });

  const signupMutation = useMutation({
    mutationFn: async (values: SignupSetupValues) => {
      await new Promise((resolve) => window.setTimeout(resolve, 900));
      return values;
    },
    onSuccess: (values) => {
      auth.signup(values.name, values.email);
      toast.success("Compliance workspace launched", {
        description: `${values.organisation} is ready for baseline review.`,
      });
      void navigate({ to: "/command-center" });
    },
  });

  const changeMode = (nextMode: "login" | "signup") => {
    setMode(nextMode);
    form.clearErrors();
  };

  if (mode === "signup") {
    return (
      <SignupOnboarding
        onBackToSignIn={() => changeMode("login")}
        onLaunch={(values) => signupMutation.mutate(values)}
        launching={signupMutation.isPending}
      />
    );
  }

  return (
    <div className="auth-shell min-h-screen bg-background lg:grid lg:grid-cols-[minmax(0,1.08fr)_minmax(480px,.92fr)]">
      <AuthStoryPanel />
      <section className="relative flex min-h-screen items-center justify-center px-5 py-12 sm:px-10 lg:px-16">
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-5 top-5 rounded-full"
          aria-label="Toggle theme"
          onClick={() => auth.setDark(!auth.dark)}
        >
          {auth.dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </Button>

        <div className="w-full max-w-md auth-card-enter">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
              <ShieldCheck className="size-5" />
            </span>
            <div>
              <div className="text-sm font-semibold">Quantbit</div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                Compliance AI
              </div>
            </div>
          </div>

          <div className="mb-7">
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-primary-soft px-2.5 py-1 text-[11px] font-semibold text-primary">
              <LockKeyhole className="size-3" /> Secure enterprise access
            </div>
            <h1 className="text-3xl font-semibold tracking-tight">Welcome back</h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Sign in to continue to your live compliance posture.
            </p>
          </div>

          <div className="mb-6 grid grid-cols-2 rounded-lg border bg-muted/35 p-1" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              onClick={() => changeMode("login")}
              className={`rounded-md px-3 py-2 text-sm font-medium transition ${mode === "login" ? "bg-surface text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signup"}
              onClick={() => changeMode("signup")}
              className={`rounded-md px-3 py-2 text-sm font-medium transition ${mode === "signup" ? "bg-surface text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
            >
              Sign up
            </button>
          </div>

          <form
            className="space-y-4"
            onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
          >
            <Field label="Work email" error={form.formState.errors.email?.message}>
              <div className="relative">
                <Mail className="absolute left-3 top-3 size-4 text-muted-foreground" />
                <Input
                  className="pl-9"
                  type="email"
                  autoComplete="email"
                  placeholder="name@company.com"
                  aria-invalid={Boolean(form.formState.errors.email)}
                  {...form.register("email")}
                />
              </div>
            </Field>

            <Field label="Password" error={form.formState.errors.password?.message}>
              <div className="relative">
                <LockKeyhole className="absolute left-3 top-3 size-4 text-muted-foreground" />
                <Input
                  className="px-9"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  aria-invalid={Boolean(form.formState.errors.password)}
                  {...form.register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute right-2.5 top-2.5 rounded p-0.5 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </Field>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-muted-foreground">
                <Checkbox defaultChecked /> Keep me signed in
              </label>
              <button
                type="button"
                className="font-medium text-primary hover:underline"
                onClick={() => toast.success("Password recovery instructions prepared")}
              >
                Forgot password?
              </button>
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={mutation.isPending}>
              {mutation.isPending ? (
                <span className="flex items-center gap-2">
                  <span className="size-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
                  Securing session…
                </span>
              ) : (
                <>
                  Continue securely
                  <ArrowRight className="size-4" />
                </>
              )}
            </Button>
          </form>

          <div className="my-6 flex items-center gap-3 text-[10px] uppercase tracking-wider text-muted-foreground">
            <span className="h-px flex-1 bg-border" /> Enterprise sign-on{" "}
            <span className="h-px flex-1 bg-border" />
          </div>
          <Button
            variant="outline"
            className="w-full"
            onClick={() => toast("Microsoft Entra ID can be connected in Administration")}
          >
            <Fingerprint className="size-4 text-primary" /> Continue with Microsoft SSO
          </Button>

          <p className="mt-7 text-center text-xs leading-5 text-muted-foreground">
            Protected with encrypted sessions, role-based access and immutable audit events.
          </p>
        </div>
      </section>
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

function AuthStoryPanel() {
  return (
    <aside className="auth-story relative hidden min-h-screen overflow-hidden bg-[#091225] p-10 text-white lg:flex lg:flex-col xl:p-14">
      <div className="auth-grid absolute inset-0 opacity-35" />
      <div className="auth-glow absolute -left-40 top-1/4 size-[520px] rounded-full bg-indigo-500/25 blur-3xl" />
      <div className="absolute right-10 top-16 size-40 rounded-full bg-teal-400/10 blur-3xl" />

      <div className="relative z-10 flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl border border-white/15 bg-white/10 backdrop-blur">
          <ShieldCheck className="size-5 text-indigo-300" />
        </span>
        <div>
          <div className="text-base font-semibold">Quantbit</div>
          <div className="text-[10px] uppercase tracking-[0.22em] text-slate-400">
            Compliance AI
          </div>
        </div>
      </div>

      <div className="relative z-10 my-auto max-w-2xl py-12">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-purple-300/20 bg-purple-300/10 px-3 py-1.5 text-xs text-purple-200">
          <Sparkles className="size-3.5" /> AI-assisted · Human controlled
        </div>
        <h2 className="max-w-lg text-4xl font-semibold leading-[1.12] tracking-tight xl:text-5xl">
          Turn compliance complexity into a live operating rhythm.
        </h2>
        <p className="mt-5 max-w-xl text-sm leading-7 text-slate-300 xl:text-base">
          Know what applies, understand what changed, assign accountable work, collect defensible
          evidence and give leadership a live compliance posture.
        </p>

        <div className="relative mt-10 max-w-xl auth-console-float">
          <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-4 shadow-2xl shadow-black/25 backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <div className="text-xs text-slate-400">KFC India Demo</div>
                <div className="mt-0.5 text-sm font-medium">Live compliance posture</div>
              </div>
              <span className="flex items-center gap-1.5 rounded-full bg-teal-400/10 px-2 py-1 text-[10px] text-teal-300">
                <span className="size-1.5 animate-pulse rounded-full bg-teal-300" /> Live
              </span>
            </div>
            <div className="grid grid-cols-[120px_1fr] gap-4 pt-4">
              <div className="grid place-items-center">
                <div className="auth-readiness-ring grid size-24 place-items-center rounded-full">
                  <div className="grid size-[74px] place-items-center rounded-full bg-[#101b31] text-center">
                    <span className="text-2xl font-semibold">84%</span>
                    <span className="-mt-4 text-[9px] text-slate-400">ready</span>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                {[
                  ["Obligations in control", "96%", "bg-teal-400"],
                  ["Evidence coverage", "88%", "bg-indigo-400"],
                  ["Risk treatments", "73%", "bg-amber-400"],
                ].map(([label, value, colour]) => (
                  <div key={label} className="rounded-lg border border-white/10 bg-black/10 p-2.5">
                    <div className="flex justify-between text-[10px] text-slate-300">
                      <span>{label}</span>
                      <b>{value}</b>
                    </div>
                    <div className="mt-2 h-1 rounded-full bg-white/10">
                      <div className={`h-1 rounded-full ${colour}`} style={{ width: value }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-[10px]">
              {["5 entities connected", "34 evidence records", "4 audits governed"].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-1.5 rounded-md bg-white/5 px-2 py-2 text-slate-300"
                >
                  <CheckCircle2 className="size-3 text-teal-300" /> {item}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-9 grid max-w-xl grid-cols-3 gap-4 text-xs text-slate-300">
          {["Role-based access", "Defensible provenance", "Board-ready assurance"].map((item) => (
            <div key={item} className="flex items-center gap-2">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-teal-400/10">
                <Check className="size-3 text-teal-300" />
              </span>
              {item}
            </div>
          ))}
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between text-[11px] text-slate-500">
        <span>Enterprise GRC for multi-location Indian organisations</span>
        <span>ISO · FSSAI · GST · Labour · EHS</span>
      </div>
    </aside>
  );
}
