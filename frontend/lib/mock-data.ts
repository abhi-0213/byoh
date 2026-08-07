export type HomeStyle =
  | "modern"
  | "minimal"
  | "luxury"
  | "traditional"
  | "scandinavian"
  | "industrial";

export const HOME_STYLES: { id: HomeStyle; label: string; description: string; image: string }[] = [
  {
    id: "modern",
    label: "Modern",
    description: "Clean lines, open spaces, contemporary finishes",
    image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=600",
  },
  {
    id: "minimal",
    label: "Minimal",
    description: "Less is more — functional simplicity",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600",
  },
  {
    id: "luxury",
    label: "Luxury",
    description: "Premium materials and bespoke details",
    image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=600",
  },
  {
    id: "traditional",
    label: "Traditional",
    description: "Timeless Indian architecture with modern comfort",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600",
  },
  {
    id: "scandinavian",
    label: "Scandinavian",
    description: "Light woods, neutral tones, cozy warmth",
    image: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=600",
  },
  {
    id: "industrial",
    label: "Industrial",
    description: "Exposed elements, raw textures, urban edge",
    image: "https://images.unsplash.com/photo-1502672260266-1c1ef2cd9361?w=600",
  },
];

export const CONSTRUCTION_JOURNEY = [
  { id: "foundation", title: "Foundation", description: "Site prep, excavation, and foundation work", duration: "4–6 weeks", costPct: 0.12 },
  { id: "structure", title: "Structure", description: "Columns, beams, slab, and structural frame", duration: "8–12 weeks", costPct: 0.28 },
  { id: "brickwork", title: "Brick Work", description: "External and internal masonry walls", duration: "4–6 weeks", costPct: 0.08 },
  { id: "plastering", title: "Plastering", description: "Internal and external plaster finishes", duration: "3–4 weeks", costPct: 0.06 },
  { id: "electrical", title: "Electrical", description: "Wiring, panels, and conduit installation", duration: "3–4 weeks", costPct: 0.07 },
  { id: "plumbing", title: "Plumbing", description: "Water supply, drainage, and sanitary lines", duration: "3–4 weeks", costPct: 0.06 },
  { id: "flooring", title: "Flooring", description: "Tiles, marble, or hardwood installation", duration: "2–3 weeks", costPct: 0.08 },
  { id: "painting", title: "Painting", description: "Interior and exterior paint work", duration: "2–3 weeks", costPct: 0.05 },
  { id: "kitchen", title: "Kitchen", description: "Modular kitchen design and installation", duration: "2–4 weeks", costPct: 0.12 },
  { id: "wardrobes", title: "Wardrobes", description: "Custom storage and wardrobe solutions", duration: "2–3 weeks", costPct: 0.04 },
  { id: "lighting", title: "Lighting", description: "Ambient, task, and accent lighting", duration: "1–2 weeks", costPct: 0.03 },
  { id: "bathrooms", title: "Bathrooms", description: "Fixtures, fittings, and waterproofing", duration: "2–3 weeks", costPct: 0.08 },
  { id: "exterior", title: "Exterior", description: "Facade, cladding, and exterior paint", duration: "2–3 weeks", costPct: 0.05 },
  { id: "landscaping", title: "Landscaping", description: "Garden, lawn, and outdoor living", duration: "2–4 weeks", costPct: 0.03 },
  { id: "completion", title: "Completion", description: "Final inspection, cleaning, and handover", duration: "1–2 weeks", costPct: 0.02 },
];

export const INSPIRATION_GALLERY = [
  { id: 1, title: "Open Plan Living", room: "Living Rooms", style: "Modern", image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=600", likes: 1240 },
  { id: 2, title: "Master Suite", room: "Bedrooms", style: "Luxury", image: "https://images.unsplash.com/photo-1616594039964-4089a9147672?w=600", likes: 892 },
  { id: 3, title: "Chef's Kitchen", room: "Kitchen", style: "Modern", image: "https://images.unsplash.com/photo-1556911220-bff31c812dba?w=600", likes: 2103 },
  { id: 4, title: "Villa Exterior", room: "Exterior", style: "Traditional", image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600", likes: 1567 },
  { id: 5, title: "Spa Bathroom", room: "Bathrooms", style: "Luxury", image: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=600", likes: 743 },
  { id: 6, title: "Scandi Bedroom", room: "Bedrooms", style: "Scandinavian", image: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=600", likes: 654 },
  { id: 7, title: "Industrial Loft", room: "Living Rooms", style: "Industrial", image: "https://images.unsplash.com/photo-1502672260266-1c1ef2cd9361?w=600", likes: 521 },
  { id: 8, title: "Minimal Kitchen", room: "Kitchen", style: "Minimal", image: "https://images.unsplash.com/photo-1600489000022-c2086d3f1d2f?w=600", likes: 987 },
  { id: 9, title: "Courtyard Home", room: "Exterior", style: "Traditional", image: "https://images.unsplash.com/photo-1600047509807-ba8f99d2d7b2?w=600", likes: 1102 },
  { id: 10, title: "Penthouse View", room: "Living Rooms", style: "Luxury", image: "https://images.unsplash.com/photo-1600607687644-c7171b42498f?w=600", likes: 1890 },
  { id: 11, title: "Guest Bath", room: "Bathrooms", style: "Modern", image: "https://images.unsplash.com/photo-1620626011761-996317b8d101?w=600", likes: 432 },
  { id: 12, title: "Garden Patio", room: "Exterior", style: "Scandinavian", image: "https://images.unsplash.com/photo-1558904541-efa843a96f01?w=600", likes: 678 },
];

export const CATEGORY_EXTRAS: Record<string, {
  brands: string[];
  mistakes: string[];
  aiTip: string;
}> = {
  flooring: {
    brands: ["Kajaria", "Somany", "Nitco", "Johnson"],
    mistakes: ["Skipping moisture testing", "Poor leveling before tiles", "Wrong tile grade for outdoor"],
    aiTip: "For 1800 sqft homes, vitrified tiles offer the best cost-to-durability ratio in Indian climate.",
  },
  painting: {
    brands: ["Asian Paints", "Berger", "Dulux", "Nerolac"],
    mistakes: ["Painting before waterproofing cures", "Skipping primer on new plaster", "Wrong sheen for kitchens"],
    aiTip: "Use low-VOC paints in bedrooms and washable finishes in high-traffic areas.",
  },
  kitchen: {
    brands: ["Hafele", "Hettich", "Sleek", "Godrej Interio"],
    mistakes: ["Insufficient counter depth", "Poor ventilation planning", "Ignoring work triangle"],
    aiTip: "Allocate 10–12% of total budget for a functional modular kitchen with soft-close hardware.",
  },
  electrical: {
    brands: ["Legrand", "Havells", "Anchor", "Schneider"],
    mistakes: ["Undersized wire gauge", "No dedicated circuits for AC", "Poor earthing"],
    aiTip: "Plan for 20% extra points — smart home and EV charging demand is rising in Indian metros.",
  },
  default: {
    brands: ["Premium Brand A", "Trusted Brand B", "Value Brand C"],
    mistakes: ["Rushing vendor selection", "Skipping written quotations", "No milestone-based payments"],
    aiTip: "Always compare at least 3 verified vendors and check recent project references.",
  },
};

export const ACHIEVEMENTS = [
  { id: "first-project", title: "Dream Begins", description: "Created your first home project", icon: "🏠" },
  { id: "ai-planner", title: "AI Explorer", description: "Generated your first AI plan", icon: "✨" },
  { id: "vendor-booked", title: "Pro Connected", description: "Booked your first professional", icon: "🤝" },
  { id: "inspiration", title: "Design Curator", description: "Saved 5 inspiration designs", icon: "📌" },
];

export function estimateDurationMonths(builtUpArea: number, floors: number): number {
  const base = Math.ceil(builtUpArea / 200) + floors * 2;
  return Math.min(Math.max(base, 8), 18);
}

export function getJourneyStatus(
  stageIndex: number,
  currentStage: string
): "completed" | "active" | "upcoming" {
  const stageOrder = CONSTRUCTION_JOURNEY.map((s) => s.id);
  const currentIdx = stageOrder.indexOf(currentStage === "planning" ? "foundation" : currentStage);
  if (stageIndex < currentIdx) return "completed";
  if (stageIndex === currentIdx) return "active";
  return "upcoming";
}
