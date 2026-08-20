import type { Category, CompanionModule, Project, Vendor } from './types';

export const COMPANION_MODULES: CompanionModule[] = [
  { id: 'roadmap', title: 'AI Home Roadmap', description: 'Permissions to handover', icon: 'map', scope: 'project', colors: ['#D97847', '#BD5C31'] },
  { id: 'reminders', title: 'AI Reminders', description: 'Alerts before costly mistakes', icon: 'notifications', scope: 'project', colors: ['#D6A445', '#B9852E'] },
  { id: 'forgetting', title: 'What Am I Forgetting?', description: 'Missed items checklist', icon: 'bulb', scope: 'global', colors: ['#C9A15A', '#A9813C'] },
  { id: 'calculators', title: 'Material Calculator', description: 'Tiles, paint, wiring quantities', icon: 'calculator', scope: 'global', colors: ['#5B9C90', '#457F75'] },
  { id: 'inspect', title: 'AI Quality Inspector', description: 'Site photo quality analysis', icon: 'scan', scope: 'project', colors: ['#8E7BA6', '#6E5C87'] },
  { id: 'health', title: 'Home Health Score', description: 'Budget, timeline & quality', icon: 'pulse', scope: 'project', colors: ['#6BAB7C', '#4E8B5F'] },
  { id: 'budget', title: 'Budget Optimizer', description: 'Save without cutting quality', icon: 'cash', scope: 'project', colors: ['#7FA06B', '#5F8250'] },
  { id: 'vastu', title: 'Vastu Assistant', description: 'Floor plan Vastu analysis', icon: 'compass', scope: 'project', colors: ['#B98A3E', '#96702F'] },
  { id: 'vendors', title: 'Smart Vendor Match', description: 'By stage, budget & city', icon: 'people', scope: 'project', colors: ['#5E88A6', '#446C87'] },
  { id: 'knowledge', title: 'Knowledge Center', description: 'Materials & permissions', icon: 'school', scope: 'global', colors: ['#5E88A6', '#3E5F76'] },
  { id: 'dream', title: 'Dream Gallery', description: 'Inspiration by room & style', icon: 'images', scope: 'global', colors: ['#C2694F', '#A14F39'] },
  { id: 'quotes', title: 'Quote Analyzer', description: 'Spot hidden charges', icon: 'document-text', scope: 'project', colors: ['#8E7BA6', '#6E5C87'] },
];

export const MOCK_PROJECTS: Project[] = [
  {
    id: 1,
    name: '3BHK Villa — Whitefield',
    city: 'Bangalore',
    plot_size: 2400,
    built_up_area: 2800,
    floors: 2,
    budget: 8500000,
    construction_stage: 'structure',
    project_scope: 'full_build',
    progress: 42,
  },
  {
    id: 2,
    name: 'Kitchen & Flooring Remodel',
    city: 'Pune',
    plot_size: 1200,
    built_up_area: 1100,
    floors: 1,
    budget: 650000,
    construction_stage: 'finishing',
    project_scope: 'partial_work',
    progress: 68,
  },
];

export const MOCK_CATEGORIES: Category[] = [
  { id: 1, name: 'Flooring', slug: 'flooring', description: 'Tiles, marble, hardwood', estimated_cost_min: 80000, estimated_cost_max: 350000 },
  { id: 2, name: 'Painting', slug: 'painting', description: 'Interior & exterior finishes', estimated_cost_min: 40000, estimated_cost_max: 180000 },
  { id: 3, name: 'Electrical', slug: 'electrical', description: 'Wiring, panels, fixtures', estimated_cost_min: 60000, estimated_cost_max: 250000 },
  { id: 4, name: 'Plumbing', slug: 'plumbing', description: 'Supply, drainage, sanitary', estimated_cost_min: 50000, estimated_cost_max: 200000 },
  { id: 5, name: 'Kitchen', slug: 'kitchen', description: 'Modular kitchens & hardware', estimated_cost_min: 150000, estimated_cost_max: 800000 },
  { id: 6, name: 'Bathrooms', slug: 'bathrooms', description: 'Fixtures & waterproofing', estimated_cost_min: 80000, estimated_cost_max: 400000 },
  { id: 7, name: 'Solar', slug: 'solar', description: 'Rooftop solar systems', estimated_cost_min: 120000, estimated_cost_max: 450000 },
  { id: 8, name: 'Interior Design', slug: 'interior-design', description: 'Full interior planning', estimated_cost_min: 100000, estimated_cost_max: 600000 },
];

export const MOCK_VENDORS: Vendor[] = [
  {
    id: 1,
    business_name: 'BuildRight Interiors',
    owner_name: 'Suresh Rao',
    city: 'Bangalore',
    phone: '+91 98765 43210',
    years_of_experience: 12,
    rating: 4.8,
    review_count: 146,
    price_range_min: 150000,
    price_range_max: 900000,
    bio: 'Verified modular kitchen and interior specialists across South Bangalore.',
    verification_status: 'verified',
    categories: ['Kitchen', 'Interior Design', 'Wardrobes'],
  },
  {
    id: 2,
    business_name: 'VoltSafe Electricals',
    owner_name: 'Ananya Iyer',
    city: 'Bangalore',
    phone: '+91 99887 66554',
    years_of_experience: 9,
    rating: 4.7,
    review_count: 98,
    price_range_min: 40000,
    price_range_max: 280000,
    bio: 'Licensed electrical contractors with smart-home wiring expertise.',
    verification_status: 'verified',
    categories: ['Electrical', 'Home Automation'],
  },
  {
    id: 3,
    business_name: 'TileCraft Studio',
    owner_name: 'Imran Khan',
    city: 'Pune',
    phone: '+91 91234 56780',
    years_of_experience: 15,
    rating: 4.9,
    review_count: 210,
    price_range_min: 70000,
    price_range_max: 400000,
    bio: 'Premium flooring & bathroom waterproofing crews.',
    verification_status: 'verified',
    categories: ['Flooring', 'Bathrooms'],
  },
];

export const FORGETTING_ITEMS = [
  { id: '1', title: 'Internet / fiber conduits', stage: 'Structure', critical: true },
  { id: '2', title: 'EV charging point provision', stage: 'Electrical', critical: true },
  { id: '3', title: 'Terrace waterproofing', stage: 'Finishing', critical: true },
  { id: '4', title: 'Exhaust for kitchen & baths', stage: 'Plumbing', critical: false },
  { id: '5', title: 'AC drain & outdoor unit pads', stage: 'Electrical', critical: true },
  { id: '6', title: 'Solar inverter space', stage: 'Electrical', critical: false },
  { id: '7', title: 'CCTV cable pathways', stage: 'Electrical', critical: false },
  { id: '8', title: 'Water softener / RO space', stage: 'Plumbing', critical: false },
];

export const CONSTRUCTION_JOURNEY = [
  { id: 'foundation', title: 'Foundation', duration: '4–6 weeks', costPct: 0.12 },
  { id: 'structure', title: 'Structure', duration: '8–12 weeks', costPct: 0.28 },
  { id: 'brickwork', title: 'Brick Work', duration: '4–6 weeks', costPct: 0.08 },
  { id: 'electrical', title: 'Electrical', duration: '3–4 weeks', costPct: 0.07 },
  { id: 'plumbing', title: 'Plumbing', duration: '3–4 weeks', costPct: 0.06 },
  { id: 'flooring', title: 'Flooring', duration: '2–3 weeks', costPct: 0.08 },
  { id: 'painting', title: 'Painting', duration: '2–3 weeks', costPct: 0.05 },
  { id: 'kitchen', title: 'Kitchen', duration: '2–4 weeks', costPct: 0.12 },
  { id: 'completion', title: 'Completion', duration: '1–2 weeks', costPct: 0.02 },
];

export const INSPIRATION = [
  { id: 1, title: 'Open Plan Living', room: 'Living', image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800' },
  { id: 2, title: "Chef's Kitchen", room: 'Kitchen', image: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=800' },
  { id: 3, title: 'Master Suite', room: 'Bedroom', image: 'https://images.unsplash.com/photo-1616594039964-4089a9147672?w=800' },
  { id: 4, title: 'Villa Exterior', room: 'Exterior', image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800' },
];
