"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery, useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Sparkles, Home, Paintbrush } from "lucide-react";
import Image from "next/image";
import { useApiToken } from "@/hooks/use-api-token";
import { categoryService, projectService } from "@/services";
import { ApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { ServicesPicker } from "@/features/projects/services-picker";
import {
  ScopeDetailsStep,
  buildServiceQuantitiesPayload,
  initQuantities,
  isScopeDetailsValid,
  type ServiceQuantityValue,
} from "@/features/projects/scope-details-step";
import { partialProjectSize } from "@/lib/partial-project";
import { HOME_STYLES, type HomeStyle } from "@/lib/mock-data";
import { cn, formatCurrency } from "@/lib/utils";
import { redirectAfterProjectCreate } from "@/lib/project-redirect";
import { areaUnitLabel, toSqFt, type AreaUnit } from "@/lib/area-units";
import type { ConstructionStage, ProjectScope, Category } from "@/types";

const EMPTY_CATEGORIES: Category[] = [];

type StepId =
  | "scope"
  | "name"
  | "city"
  | "plot"
  | "area"
  | "scope_details"
  | "floors"
  | "budget"
  | "stage"
  | "services"
  | "style"
  | "plan";

const STEP_META: Record<StepId, { title: string; subtitle: string }> = {
  scope: {
    title: "What are you planning?",
    subtitle: "Build a full home, or get help with specific work like paint, tiles, kitchen…",
  },
  name: { title: "Project Name", subtitle: "Give your project a name" },
  city: { title: "Location", subtitle: "Where is the work happening?" },
  plot: { title: "Plot Size", subtitle: "Total plot area — sq ft or sq yd" },
  area: { title: "Built-up Area", subtitle: "Total constructed area — sq ft or sq yd" },
  scope_details: {
    title: "Service Details",
    subtitle: "Answer what a specialist would ask — door counts, paint catalogue, tile type…",
  },
  floors: { title: "Floors", subtitle: "Number of floors" },
  budget: { title: "Budget", subtitle: "Optional — skip if you only want our cost estimate" },
  stage: { title: "Construction Stage", subtitle: "Where are you today?" },
  services: {
    title: "What Do You Need?",
    subtitle: "Select the services you want — estimate is per service, not whole home",
  },
  style: { title: "Preferred Style", subtitle: "Choose your design aesthetic" },
  plan: { title: "Generate Plan", subtitle: "Review and create your project" },
};

const FULL_FLOW: StepId[] = ["scope", "name", "city", "plot", "area", "floors", "budget", "stage", "services", "style", "plan"];
const PARTIAL_FLOW: StepId[] = ["scope", "name", "city", "services", "scope_details", "budget", "plan"];

type FormData = {
  name: string;
  city: string;
  plot_size: string;
  built_up_area: string;
  floors: string;
  budget: string;
  construction_stage: string;
  preferred_style: HomeStyle;
  expected_completion: string;
};

const initial: FormData = {
  name: "",
  city: "",
  plot_size: "",
  built_up_area: "",
  floors: "1",
  budget: "",
  construction_stage: "planning",
  preferred_style: "modern",
  expected_completion: "",
};

function AreaUnitToggle({ unit, onChange }: { unit: AreaUnit; onChange: (u: AreaUnit) => void }) {
  return (
    <div className="mt-2 flex gap-2">
      {(["sqft", "sqyd"] as const).map((u) => (
        <button
          key={u}
          type="button"
          onClick={() => onChange(u)}
          className={cn(
            "rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
            unit === u
              ? "bg-[var(--primary)] text-white"
              : "bg-[var(--muted-bg)] text-[var(--muted)] hover:text-[var(--foreground)]"
          )}
        >
          {areaUnitLabel(u)}
        </button>
      ))}
    </div>
  );
}

export default function ProjectWizardPage() {
  const searchParams = useSearchParams();
  const estimateMode = searchParams.get("intent") === "estimate";

  const [projectScope, setProjectScope] = useState<ProjectScope | null>(
    estimateMode ? "partial_work" : null
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [form, setForm] = useState<FormData>(initial);
  const [plotUnit, setPlotUnit] = useState<AreaUnit>("sqyd");
  const [builtUpUnit, setBuiltUpUnit] = useState<AreaUnit>("sqft");
  const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
  const [serviceQuantities, setServiceQuantities] = useState<Record<number, ServiceQuantityValue>>({});
  const [generating, setGenerating] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const { getApiToken } = useApiToken();

  const { data: categoriesData, isLoading: categoriesLoading, isError: categoriesError, refetch: refetchCategories } = useQuery({
    queryKey: ["categories"],
    queryFn: () => categoryService.list(),
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });
  const categories = categoriesData?.items ?? EMPTY_CATEGORIES;

  useEffect(() => {
    setServiceQuantities((prev) => {
      const next = initQuantities(selectedCategories, categories);
      for (const id of selectedCategories) {
        if (prev[id]) next[id] = prev[id];
      }
      const prevIds = Object.keys(prev).sort().join(",");
      const nextIds = Object.keys(next).sort().join(",");
      if (prevIds === nextIds && selectedCategories.every((id) => prev[id] === next[id])) {
        return prev;
      }
      return next;
    });
  }, [selectedCategories, categories]);

  const flow = projectScope === "partial_work" ? PARTIAL_FLOW : FULL_FLOW;
  const stepId = flow[stepIndex] ?? "scope";
  const meta = STEP_META[stepId];
  const isPartial = projectScope === "partial_work";

  const selectedCategoryNames = categories
    .filter((c) => selectedCategories.includes(c.id))
    .map((c) => c.name);

  const update = (key: keyof FormData, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const toggleCategory = (id: number) => {
    setSelectedCategories((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const buildPayload = () => {
    const city = form.city.trim();
    const scope = projectScope ?? "full_build";

    if (scope === "partial_work") {
      const size = partialProjectSize(selectedCategories, categories, serviceQuantities);
      const serviceQty = buildServiceQuantitiesPayload(selectedCategories, categories, serviceQuantities);
      return {
        name: form.name.trim() || `${city} — ${selectedCategoryNames[0] ?? "Work"}`.slice(0, 255),
        city,
        plot_size: size,
        built_up_area: size,
        floors: 1,
        ...(Number(form.budget) > 0 ? { budget: Number(form.budget) } : {}),
        construction_stage: "finishing" as ConstructionStage,
        project_scope: "partial_work" as ProjectScope,
        category_ids: selectedCategories,
        scope_data: { service_quantities: serviceQty },
      };
    }

    return {
      name: form.name.trim() || `${city} Home`,
      city,
      plot_size: toSqFt(Number(form.plot_size), plotUnit),
      built_up_area: toSqFt(Number(form.built_up_area), builtUpUnit),
      floors: Number(form.floors),
      ...(Number(form.budget) > 0 ? { budget: Number(form.budget) } : {}),
      construction_stage: form.construction_stage as ConstructionStage,
      project_scope: "full_build" as ProjectScope,
      category_ids: selectedCategories,
      ...(form.expected_completion ? { expected_completion: form.expected_completion } : {}),
    };
  };

  const canNext = useMemo(() => {
    switch (stepId) {
      case "scope":
        return projectScope !== null;
      case "name":
        return isPartial || estimateMode || form.name.trim().length > 0;
      case "city":
        return form.city.trim().length > 0;
      case "plot":
        return Number(form.plot_size) > 0;
      case "area":
      case "scope_details":
        return isPartial ? isScopeDetailsValid(selectedCategories, categories, serviceQuantities) : Number(form.built_up_area) > 0;
      case "floors":
        return Number(form.floors) >= 1;
      case "budget":
        return true;
      case "stage":
        return !!form.construction_stage;
      case "services":
        return !categoriesLoading && !categoriesError && selectedCategories.length > 0;
      case "style":
        return !!form.preferred_style;
      default:
        return true;
    }
  }, [stepId, projectScope, form, selectedCategories, isPartial, estimateMode, categories, serviceQuantities, categoriesLoading, categoriesError]);

  const mutation = useMutation({
    mutationFn: async () => {
      const token = await getApiToken();
      if (!token) throw new ApiError(401, "Please sign in again.");
      return projectService.create(buildPayload(), token);
    },
    onSuccess: (project) => {
      redirectAfterProjectCreate(project.id, {
        preferred_style: form.preferred_style,
        category_ids: selectedCategories,
        project_scope: projectScope ?? "full_build",
        service_quantities: buildServiceQuantitiesPayload(selectedCategories, categories, serviceQuantities),
      });
    },
    onError: () => setGenerating(false),
  });

  const handleContinue = () => {
    setSubmitError(null);
    if (!canNext) return;
    setStepIndex((i) => Math.min(i + 1, flow.length - 1));
  };

  const handleGenerate = () => {
    if (!canNext && stepId !== "plan") {
      setSubmitError("Please complete all required fields.");
      return;
    }
    setSubmitError(null);
    setGenerating(true);
    setTimeout(() => mutation.mutate(), estimateMode ? 800 : 2000);
  };

  const progress = ((stepIndex + 1) / flow.length) * 100;
  const isServicesStep = stepId === "services";
  const isScopeStep = stepId === "scope_details";

  return (
    <div className={cn("mx-auto w-full", isServicesStep || isScopeStep ? "max-w-6xl" : "max-w-xl")}>
      <div className="mb-8">
        <div className="mb-2 flex justify-between text-xs text-[var(--muted)]">
          <span>
            Step {stepIndex + 1} of {flow.length}
            {isPartial && " · Specific work"}
          </span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-[var(--muted-bg)]">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={stepId}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <h1 className="text-2xl font-bold tracking-tight">{meta.title}</h1>
          <p className="mt-1 text-[var(--muted)]">{meta.subtitle}</p>
          {submitError && stepId !== "plan" && (
            <p className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">{submitError}</p>
          )}

          <div className="mt-8 space-y-4">
            {stepId === "scope" && (
              <div className="grid gap-3">
                {(
                  [
                    {
                      id: "full_build" as ProjectScope,
                      icon: Home,
                      title: "Build a new home",
                      desc: "Full construction — plot, structure, all stages",
                    },
                    {
                      id: "partial_work" as ProjectScope,
                      icon: Paintbrush,
                      title: "Specific work only",
                      desc: "Painting, tiles, kitchen, wardrobes, electrical…",
                    },
                  ] as const
                ).map(({ id, icon: Icon, title, desc }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setProjectScope(id);
                      if (id === "partial_work") setForm((f) => ({ ...f, construction_stage: "finishing" }));
                    }}
                    className={cn(
                      "flex items-start gap-4 rounded-2xl border p-4 text-left transition-all",
                      projectScope === id
                        ? "border-[var(--primary)] bg-[var(--primary-muted)] ring-2 ring-[var(--primary)]/20"
                        : "border-[var(--border)] hover:border-[var(--primary)]/40"
                    )}
                  >
                    <div className="rounded-xl bg-[var(--card-solid)] p-2">
                      <Icon className="h-5 w-5 text-[var(--primary)]" />
                    </div>
                    <div>
                      <p className="font-semibold">{title}</p>
                      <p className="mt-1 text-sm text-[var(--muted)]">{desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {stepId === "name" && (
              <div>
                <Label htmlFor="name">Project Name{isPartial ? " (optional)" : ""}</Label>
                <Input
                  id="name"
                  placeholder={isPartial ? "e.g. Kitchen renovation" : "e.g. Sharma Residence"}
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  className="mt-2"
                />
              </div>
            )}

            {stepId === "city" && (
              <div>
                <Label htmlFor="city">City</Label>
                <Input id="city" placeholder="e.g. Hyderabad" value={form.city} onChange={(e) => update("city", e.target.value)} className="mt-2" />
              </div>
            )}

            {stepId === "plot" && (
              <div>
                <Label htmlFor="plot">Plot Size ({areaUnitLabel(plotUnit)})</Label>
                <Input id="plot" type="number" placeholder={plotUnit === "sqyd" ? "267" : "2400"} value={form.plot_size} onChange={(e) => update("plot_size", e.target.value)} className="mt-2" />
                <AreaUnitToggle unit={plotUnit} onChange={setPlotUnit} />
              </div>
            )}

            {stepId === "area" && (
              <div>
                <Label htmlFor="area">Built-up Area ({areaUnitLabel(builtUpUnit)})</Label>
                <Input id="area" type="number" placeholder={builtUpUnit === "sqyd" ? "200" : "1800"} value={form.built_up_area} onChange={(e) => update("built_up_area", e.target.value)} className="mt-2" />
                <AreaUnitToggle unit={builtUpUnit} onChange={setBuiltUpUnit} />
              </div>
            )}

            {stepId === "scope_details" && (
              <ScopeDetailsStep
                selectedCategories={selectedCategories}
                categories={categories}
                quantities={serviceQuantities}
                onChange={setServiceQuantities}
              />
            )}

            {stepId === "floors" && (
              <div>
                <Label htmlFor="floors">Number of Floors</Label>
                <Input id="floors" type="number" min={1} value={form.floors} onChange={(e) => update("floors", e.target.value)} className="mt-2" />
              </div>
            )}

            {stepId === "budget" && (
              <div>
                <Label htmlFor="budget">Budget (₹) — optional</Label>
                <Input id="budget" type="number" placeholder="Skip if unknown — we'll estimate cost" value={form.budget} onChange={(e) => update("budget", e.target.value)} className="mt-2" />
                {Number(form.budget) > 0 && <p className="mt-2 text-sm text-[var(--primary)]">{formatCurrency(Number(form.budget))}</p>}
                <p className="mt-2 text-xs text-[var(--muted)]">Leave blank to continue — your estimate comes from selected services, not this number.</p>
              </div>
            )}

            {stepId === "stage" && (
              <div>
                <Label htmlFor="stage">Construction Stage</Label>
                <Select id="stage" value={form.construction_stage} onChange={(e) => update("construction_stage", e.target.value)} className="mt-2">
                  <option value="planning">Planning</option>
                  <option value="foundation">Foundation</option>
                  <option value="structure">Structure</option>
                  <option value="finishing">Finishing</option>
                  <option value="completed">Completed</option>
                </Select>
              </div>
            )}

            {stepId === "services" && (
              <ServicesPicker
                categories={categories}
                selected={selectedCategories}
                onToggle={toggleCategory}
                onClear={() => setSelectedCategories([])}
                isLoading={categoriesLoading}
                isError={categoriesError}
                onRetry={() => refetchCategories()}
              />
            )}

            {stepId === "style" && (
              <div className="grid gap-3 sm:grid-cols-2">
                {HOME_STYLES.map((style) => (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => update("preferred_style", style.id)}
                    className={cn(
                      "overflow-hidden rounded-2xl border text-left transition-all",
                      form.preferred_style === style.id ? "border-[var(--primary)] ring-2 ring-[var(--primary)]/30" : "border-[var(--border)]"
                    )}
                  >
                    <div className="relative h-24">
                      <Image src={style.image} alt={style.label} fill className="object-cover" unoptimized />
                    </div>
                    <div className="p-3">
                      <p className="font-medium">{style.label}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {stepId === "plan" && (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--card-solid)] p-6 text-center">
                {generating || mutation.isPending ? (
                  <div className="py-8">
                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }} className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--primary-muted)]">
                      <Sparkles className="h-8 w-8 text-[var(--primary)]" />
                    </motion.div>
                    <p className="font-medium">{isPartial ? "Calculating service estimates…" : "AI is crafting your home plan…"}</p>
                  </div>
                ) : (
                  <>
                    <Sparkles className="mx-auto h-10 w-10 text-[var(--primary)]" />
                    <h3 className="mt-4 text-lg font-semibold">{isPartial ? "Your service estimate" : "Your home plan"}</h3>
                    <p className="mt-2 text-sm text-[var(--muted)]">
                      {form.city} · {isPartial ? `${selectedCategoryNames.length} services` : `${form.built_up_area} ${areaUnitLabel(builtUpUnit)}`}
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      {selectedCategoryNames.map((name) => (
                        <span key={name} className="rounded-full bg-[var(--primary-muted)] px-3 py-1 text-xs text-[var(--primary)]">{name}</span>
                      ))}
                    </div>
                    {isPartial && (
                      <p className="mt-4 text-xs text-[var(--muted)]">
                        Estimate = sum of market ranges for each service, adjusted for your work area. Not a full home build cost.
                      </p>
                    )}
                  </>
                )}
                {mutation.isError && (
                  <p className="mt-4 text-sm text-red-500">
                    {mutation.error instanceof ApiError ? mutation.error.message : "Failed to create project"}
                  </p>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="mt-10 flex justify-between gap-3">
        <Button
          variant="secondary"
          onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
          disabled={stepIndex === 0 || generating || mutation.isPending}
        >
          <ChevronLeft className="h-4 w-4" /> Back
        </Button>
        {stepId !== "plan" ? (
          <Button onClick={handleContinue} disabled={!canNext}>
            Continue <ChevronRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={handleGenerate} disabled={generating || mutation.isPending}>
            <Sparkles className="h-4 w-4" /> {isPartial || estimateMode ? "Generate Cost Estimate" : "Generate AI Plan"}
          </Button>
        )}
      </div>
    </div>
  );
}
