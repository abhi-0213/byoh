export interface ChecklistItem {
  id: number;
  title: string;
  completed: boolean;
  sort_order: number;
}

export interface RoadmapStage {
  id: number;
  phase: string;
  name: string;
  slug: string;
  description: string;
  estimated_budget: number;
  estimated_duration_days: number;
  progress: number;
  status: string;
  dependencies: string[];
  sort_order: number;
  checklist_items: ChecklistItem[];
}

export interface Roadmap {
  project_id: number;
  phases: Record<string, RoadmapStage[]>;
  total_budget: number;
  total_duration_days: number;
  overall_progress: number;
  roadmap_type?: "full_build" | "partial_work";
  scope_summary?: string;
  service_slugs?: string[];
}

export interface Reminder {
  id: number;
  title: string;
  message: string;
  due_date?: string;
  priority: string;
  category: string;
  is_read: boolean;
  created_at: string;
}

export interface QuoteAnalysis {
  id: number;
  project_id: number;
  filename: string;
  analysis: Record<string, unknown>;
  created_at: string;
}

export interface MaterialCalcResult {
  calc_type: string;
  quantity: number;
  unit: string;
  estimated_cost_min: number;
  estimated_cost_max: number;
  breakdown: Record<string, unknown>;
  notes: string;
}

export interface InspectIssue {
  issue: string;
  severity: "low" | "medium" | "high";
  confidence: number;
  recommendation: string;
}

export interface InspectResult {
  summary: string;
  overall_score: number;
  issues: InspectIssue[];
  passed_checks: string[];
}

export interface HealthMetric {
  label: string;
  score: number;
  status: "excellent" | "good" | "warning" | "critical";
  insight: string;
}

export interface HomeHealth {
  project_id: number;
  overall_score: number;
  metrics: HealthMetric[];
}

export interface SavingsSuggestion {
  category: string;
  current_choice: string;
  suggested_choice: string;
  estimated_saving: number;
  quality_impact: string;
  reason: string;
}

export interface SiteReport {
  id: number;
  project_id: number;
  report_date: string;
  work_today: string;
  work_tomorrow: string;
  weather: string;
  delay_reason?: string;
  progress_pct: number;
  timeline_impact: string;
  photos: string[];
  created_at: string;
}

export interface TimelineStage {
  name: string;
  slug: string;
  status: "completed" | "in_progress" | "upcoming" | "pending";
  progress: number;
  estimated_days: number;
}

export interface ProjectDocument {
  id: number;
  project_id: number;
  folder: string;
  name: string;
  doc_type: string;
  file_url?: string;
  metadata_json: Record<string, unknown>;
  created_at: string;
}

export interface MaintenanceItem {
  task: string;
  frequency: string;
  next_due: string;
  priority: string;
  estimated_cost: number;
}

export interface VastuRoom {
  room: string;
  current: string;
  ideal: string;
  score: number;
  suggestion: string;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  topic: string;
  excerpt: string;
  read_time_min: number;
  tags: string[];
}

export interface DreamDesign {
  id: string;
  title: string;
  category: string;
  style: string;
  image_url: string;
  tags: string[];
}

export interface SavedDesign {
  id: number;
  design_id: string;
  title: string;
  collection: string;
  image_url: string;
  tags: string[];
  created_at: string;
}

export interface CompanionModule {
  id: string;
  title: string;
  description: string;
  href: string;
  icon: string;
  scope: "global" | "project";
  gradient: string;
}
