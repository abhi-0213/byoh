import type { CompanionModule } from "@/types/companion";

export const COMPANION_MODULES: CompanionModule[] = [
  { id: "roadmap", title: "AI Home Roadmap", description: "Complete construction roadmap from permissions to handover", href: "", icon: "Map", scope: "project", gradient: "from-indigo-500 to-violet-600" },
  { id: "checklist", title: "Smart Checklist", description: "Interactive stage checklists with auto progress", href: "", icon: "CheckSquare", scope: "project", gradient: "from-emerald-500 to-teal-500" },
  { id: "reminders", title: "AI Reminders", description: "Proactive alerts before costly mistakes happen", href: "", icon: "Bell", scope: "project", gradient: "from-amber-500 to-orange-500" },
  { id: "quote-analyzer", title: "Quote Analyzer", description: "Upload quotations — spot hidden charges instantly", href: "", icon: "FileSearch", scope: "project", gradient: "from-rose-500 to-pink-500" },
  { id: "material-calculator", title: "Material Calculator", description: "Tiles, paint, granite, wiring — precise quantities", href: "/companion/calculators", icon: "Calculator", scope: "global", gradient: "from-cyan-500 to-blue-500" },
  { id: "quality-inspector", title: "AI Quality Inspector", description: "Upload site photos for quality analysis", href: "", icon: "ScanEye", scope: "project", gradient: "from-purple-500 to-fuchsia-500" },
  { id: "home-passport", title: "Home Passport", description: "Digital record of warranties, plans, and bills", href: "", icon: "BookOpen", scope: "project", gradient: "from-slate-600 to-slate-800" },
  { id: "home-health", title: "Home Health Score", description: "Budget, timeline, quality & documentation gauges", href: "", icon: "Activity", scope: "project", gradient: "from-green-500 to-emerald-600" },
  { id: "budget-optimizer", title: "Budget Optimizer", description: "Smart savings without compromising quality", href: "", icon: "PiggyBank", scope: "project", gradient: "from-lime-500 to-green-600" },
  { id: "site-report", title: "Daily Site Report", description: "Work log, photos, weather & timeline impact", href: "", icon: "ClipboardList", scope: "project", gradient: "from-orange-500 to-red-500" },
  { id: "timeline", title: "Construction Timeline", description: "Amazon-style progress tracking by stage", href: "", icon: "GitBranch", scope: "project", gradient: "from-blue-500 to-indigo-600" },
  { id: "dream-gallery", title: "Dream Gallery", description: "Pinterest-style inspiration by room and style", href: "/companion/dream-gallery", icon: "Images", scope: "global", gradient: "from-pink-500 to-rose-500" },
  { id: "saved-designs", title: "Saved Designs", description: "Collections, wishlist, and design comparisons", href: "/companion/saved-designs", icon: "Heart", scope: "global", gradient: "from-red-500 to-rose-500" },
  { id: "document-vault", title: "Document Vault", description: "Secure, searchable storage for all project docs", href: "", icon: "FolderLock", scope: "project", gradient: "from-gray-600 to-gray-800" },
  { id: "maintenance", title: "Maintenance Mode", description: "Post-completion home care reminders", href: "", icon: "Wrench", scope: "project", gradient: "from-teal-500 to-cyan-600" },
  { id: "vastu", title: "Vastu Assistant", description: "Optional floor plan Vastu analysis", href: "", icon: "Compass", scope: "project", gradient: "from-yellow-500 to-amber-600" },
  { id: "cost-benchmarks", title: "Cost Benchmarks", description: "Anonymous market comparison for your city", href: "/companion/benchmarks", icon: "BarChart3", scope: "global", gradient: "from-violet-500 to-purple-600" },
  { id: "vendors", title: "Smart Vendor Match", description: "Recommendations by stage, budget & location", href: "", icon: "UserCheck", scope: "project", gradient: "from-emerald-600 to-green-700" },
  { id: "forgetting", title: "What Am I Forgetting?", description: "Proactive checklist of commonly missed items", href: "/companion/forgetting", icon: "Lightbulb", scope: "global", gradient: "from-amber-400 to-yellow-500" },
  { id: "knowledge-center", title: "Knowledge Center", description: "Learn construction, materials, and permissions", href: "/companion/knowledge", icon: "GraduationCap", scope: "global", gradient: "from-blue-600 to-indigo-700" },
  { id: "analytics", title: "Analytics Dashboard", description: "Budget, progress, and spending visualizations", href: "", icon: "LineChart", scope: "project", gradient: "from-indigo-600 to-blue-700" },
];

export function projectModuleHref(moduleId: string, projectId: number): string {
  const map: Record<string, string> = {
    roadmap: "roadmap",
    checklist: "roadmap",
    reminders: "reminders",
    "quote-analyzer": "quotes",
    "quality-inspector": "inspect",
    "home-passport": "passport",
    "home-health": "health",
    "budget-optimizer": "budget-optimizer",
    "site-report": "site-reports",
    timeline: "timeline",
    "document-vault": "documents",
    maintenance: "maintenance",
    vastu: "vastu",
    vendors: "vendors",
    analytics: "analytics",
  };
  return `/projects/${projectId}/${map[moduleId] ?? moduleId}`;
}

export function globalModuleHref(moduleId: string): string {
  const mod = COMPANION_MODULES.find((m) => m.id === moduleId);
  if (mod?.href) return mod.href;
  return `/companion/${moduleId}`;
}
