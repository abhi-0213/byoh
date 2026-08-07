/**
 * Expert scope forms — each service asks what a contractor would ask on site.
 * Option `priceFactor` adjusts estimate vs baseline (1.0 = market mid).
 */

export type ScopeFieldType = "number" | "select" | "multiselect" | "text";

export type ScopeFieldOption = {
  id: string;
  label: string;
  priceFactor?: number;
};

export type ScopeField = {
  id: string;
  label: string;
  type: ScopeFieldType;
  required?: boolean;
  unit?: string;
  placeholder?: string;
  hint?: string;
  default?: string | number | string[];
  min?: number;
  options?: ScopeFieldOption[];
  /** When set, this field drives primary quantity for estimates */
  primaryQuantity?: boolean;
};

export type ServiceScopeDefinition = {
  title: string;
  intro?: string;
  fields: ScopeField[];
};

export const SERVICE_SCOPE_CATALOG: Record<string, ServiceScopeDefinition> = {
  painting: {
    title: "Interior Painting",
    intro: "Specify surfaces, paint grade, and area — same details a painter quotes on.",
    fields: [
      {
        id: "paint_area_sqft",
        label: "Total paintable area",
        type: "number",
        unit: "sq ft",
        default: 800,
        min: 1,
        required: true,
        primaryQuantity: true,
        hint: "Walls + ceiling: room floor area × 3.5. Example: 200 sq ft room ≈ 700 sq ft paint area.",
      },
      {
        id: "num_rooms",
        label: "Number of rooms",
        type: "number",
        default: 3,
        min: 1,
        hint: "Optional — helps validate area",
      },
      {
        id: "surfaces",
        label: "Surfaces to paint",
        type: "multiselect",
        default: ["walls", "ceiling"],
        options: [
          { id: "walls", label: "Walls" },
          { id: "ceiling", label: "Ceiling" },
          { id: "doors", label: "Doors (enamel)", priceFactor: 1.08 },
          { id: "windows", label: "Window frames", priceFactor: 1.05 },
          { id: "grille", label: "Grills / railing", priceFactor: 1.12 },
        ],
      },
      {
        id: "paint_type",
        label: "Paint type",
        type: "select",
        default: "premium_emulsion",
        required: true,
        options: [
          { id: "economy_emulsion", label: "Economy emulsion (tractor/distemper grade)", priceFactor: 0.75 },
          { id: "premium_emulsion", label: "Premium washable emulsion (Asian/Royal/Berger)", priceFactor: 1.0 },
          { id: "luxury_emulsion", label: "Luxury / low-VOC emulsion", priceFactor: 1.28 },
          { id: "enamel", label: "Enamel (doors, metal, wood)", priceFactor: 1.15 },
          { id: "texture", label: "Texture / designer finish", priceFactor: 1.45 },
          { id: "putty_only", label: "Putty + primer only (no top coat yet)", priceFactor: 0.55 },
        ],
      },
      {
        id: "finish",
        label: "Finish",
        type: "select",
        default: "matte",
        options: [
          { id: "matte", label: "Matte / flat" },
          { id: "satin", label: "Satin / eggshell", priceFactor: 1.05 },
          { id: "glossy", label: "High gloss", priceFactor: 1.1 },
        ],
      },
      {
        id: "putty",
        label: "Wall putty",
        type: "select",
        default: "full",
        options: [
          { id: "none", label: "No putty (repaint on good surface)", priceFactor: 0.82 },
          { id: "partial", label: "Partial / touch-up putty", priceFactor: 0.92 },
          { id: "full", label: "Full putty on walls", priceFactor: 1.0 },
          { id: "two_coat_putty", label: "Two-coat putty (new plaster)", priceFactor: 1.18 },
        ],
      },
      {
        id: "primer",
        label: "Primer coat",
        type: "select",
        default: "yes",
        options: [
          { id: "no", label: "Skip primer", priceFactor: 0.9 },
          { id: "yes", label: "Standard primer", priceFactor: 1.0 },
          { id: "stain_block", label: "Stain-blocking / sealer primer", priceFactor: 1.12 },
        ],
      },
      {
        id: "top_coats",
        label: "Top paint coats",
        type: "select",
        default: "2",
        options: [
          { id: "1", label: "1 coat (touch-up)", priceFactor: 0.65 },
          { id: "2", label: "2 coats (standard)", priceFactor: 1.0 },
          { id: "3", label: "3 coats (deep colour change)", priceFactor: 1.22 },
        ],
      },
      {
        id: "condition",
        label: "Current wall condition",
        type: "select",
        default: "average",
        options: [
          { id: "good", label: "Good — light sand & paint", priceFactor: 0.9 },
          { id: "average", label: "Average — minor cracks, fill & paint", priceFactor: 1.0 },
          { id: "poor", label: "Poor — peel, damp stains, heavy prep", priceFactor: 1.35 },
        ],
      },
    ],
  },

  "exterior-paint": {
    title: "Exterior Painting",
    intro: "Weather-facing walls need different specs than interior work.",
    fields: [
      {
        id: "exterior_area_sqft",
        label: "Exterior wall area",
        type: "number",
        unit: "sq ft",
        default: 600,
        min: 1,
        required: true,
        primaryQuantity: true,
        hint: "Rough estimate: building perimeter × floor height × floors",
      },
      {
        id: "exterior_paint_type",
        label: "Exterior paint system",
        type: "select",
        default: "acrylic",
        required: true,
        options: [
          { id: "acrylic", label: "Acrylic emulsion (standard)", priceFactor: 1.0 },
          { id: "weather_shield", label: "Weather-shield / elastomeric", priceFactor: 1.25 },
          { id: "texture", label: "Exterior texture finish", priceFactor: 1.4 },
          { id: "enamel_trim", label: "Enamel on grills & railing only", priceFactor: 0.85 },
        ],
      },
      { id: "scaffolding", label: "Scaffolding / ladder access", type: "select", default: "ladder", options: [
        { id: "ladder", label: "Ground + ladder (G/G+1)", priceFactor: 1.0 },
        { id: "scaffold", label: "Full scaffolding (multi-floor)", priceFactor: 1.2 },
      ]},
      { id: "exterior_coats", label: "Coats", type: "select", default: "2", options: [
        { id: "1", label: "1 coat", priceFactor: 0.7 },
        { id: "2", label: "2 coats", priceFactor: 1.0 },
        { id: "3", label: "3 coats", priceFactor: 1.18 },
      ]},
    ],
  },

  doors: {
    title: "Doors",
    intro: "Count each door — main, internal, and bathroom are priced differently.",
    fields: [
      { id: "main_doors", label: "Main / entrance doors", type: "number", default: 1, min: 0, required: true, hint: "Usually 1 solid main door" },
      { id: "bedroom_doors", label: "Bedroom doors", type: "number", default: 3, min: 0, required: true },
      { id: "bathroom_doors", label: "Bathroom doors", type: "number", default: 2, min: 0, required: true },
      { id: "other_doors", label: "Other (puja, balcony, store)", type: "number", default: 0, min: 0 },
      {
        id: "door_material",
        label: "Door material (majority)",
        type: "select",
        default: "flush_teak_frame",
        required: true,
        options: [
          { id: "flush_teak_frame", label: "Flush door + teak frame (standard)", priceFactor: 1.0 },
          { id: "solid_teak", label: "Solid teak / designer main door", priceFactor: 2.2 },
          { id: "wpc", label: "WPC door (moisture resistant)", priceFactor: 0.95 },
          { id: "upvc", label: "UPVC door", priceFactor: 0.88 },
          { id: "membrane", label: "Membrane / laminated flush", priceFactor: 1.15 },
        ],
      },
      { id: "include_frame", label: "Include door frame", type: "select", default: "yes", options: [
        { id: "yes", label: "Yes — frame + door", priceFactor: 1.0 },
        { id: "door_only", label: "Door shutter only (frame exists)", priceFactor: 0.72 },
      ]},
      { id: "include_hardware", label: "Hardware (locks, handles, hinges)", type: "select", default: "standard", options: [
        { id: "basic", label: "Basic hardware", priceFactor: 0.88 },
        { id: "standard", label: "Standard branded hardware", priceFactor: 1.0 },
        { id: "premium", label: "Premium / smart lock ready", priceFactor: 1.35 },
      ]},
    ],
  },

  windows: {
    title: "Windows",
    intro: "Count each window unit — type and glass change the price significantly.",
    fields: [
      {
        id: "window_count",
        label: "Total number of windows",
        type: "number",
        default: 6,
        min: 1,
        required: true,
        primaryQuantity: true,
      },
      {
        id: "window_type",
        label: "Window type",
        type: "select",
        default: "upvc_sliding",
        required: true,
        options: [
          { id: "upvc_sliding", label: "UPVC sliding (most common)", priceFactor: 1.0 },
          { id: "upvc_casement", label: "UPVC casement / openable", priceFactor: 1.12 },
          { id: "aluminium", label: "Aluminium sliding", priceFactor: 0.85 },
          { id: "wooden", label: "Wooden window", priceFactor: 1.35 },
        ],
      },
      {
        id: "glass_type",
        label: "Glass",
        type: "select",
        default: "clear_5mm",
        options: [
          { id: "clear_5mm", label: "Clear 5 mm", priceFactor: 1.0 },
          { id: "tinted", label: "Tinted / reflective", priceFactor: 1.15 },
          { id: "double_glazed", label: "Double glazed (DGU)", priceFactor: 1.45 },
        ],
      },
      { id: "include_grills", label: "Safety grills", type: "select", default: "yes", options: [
        { id: "no", label: "No grills", priceFactor: 0.88 },
        { id: "yes", label: "MS grills included", priceFactor: 1.0 },
        { id: "premium", label: "Designer / SS grills", priceFactor: 1.25 },
      ]},
      { id: "include_mesh", label: "Mosquito mesh / ventilator", type: "select", default: "mesh_some", options: [
        { id: "none", label: "None", priceFactor: 0.95 },
        { id: "mesh_some", label: "Mesh on bedroom windows", priceFactor: 1.0 },
        { id: "mesh_all", label: "Mesh on all windows", priceFactor: 1.08 },
      ]},
    ],
  },

  flooring: {
    title: "Flooring & Tiles",
    intro: "Material and area drive 90% of the flooring quote.",
    fields: [
      { id: "floor_area_sqft", label: "Floor area", type: "number", unit: "sq ft", default: 800, min: 1, required: true, primaryQuantity: true },
      {
        id: "floor_material",
        label: "Flooring material",
        type: "select",
        default: "vitrified_600",
        required: true,
        options: [
          { id: "ceramic", label: "Ceramic tiles (budget)", priceFactor: 0.78 },
          { id: "vitrified_600", label: "Vitrified 2×2 (600×600)", priceFactor: 1.0 },
          { id: "vitrified_large", label: "Large format vitrified (800×800+)", priceFactor: 1.18 },
          { id: "marble", label: "Marble / granite", priceFactor: 1.65 },
          { id: "wooden_laminate", label: "Wooden / laminate flooring", priceFactor: 1.35 },
          { id: "spc_vinyl", label: "SPC / vinyl planks", priceFactor: 1.1 },
        ],
      },
      { id: "skirting", label: "Skirting", type: "select", default: "yes", options: [
        { id: "no", label: "No skirting", priceFactor: 0.92 },
        { id: "yes", label: "Standard skirting", priceFactor: 1.0 },
        { id: "premium", label: "Matching premium skirting", priceFactor: 1.1 },
      ]},
      { id: "demolition", label: "Remove existing floor", type: "select", default: "no", options: [
        { id: "no", label: "New floor / bare slab", priceFactor: 1.0 },
        { id: "yes", label: "Break & remove old tiles", priceFactor: 1.15 },
      ]},
    ],
  },

  kitchen: {
    title: "Modular Kitchen",
    intro: "Layout and finish decide modular kitchen cost — not sq ft alone.",
    fields: [
      {
        id: "kitchen_layout",
        label: "Kitchen layout",
        type: "select",
        default: "l_shape",
        required: true,
        options: [
          { id: "straight", label: "Straight (single wall)", priceFactor: 0.72 },
          { id: "parallel", label: "Parallel / galley", priceFactor: 0.88 },
          { id: "l_shape", label: "L-shaped", priceFactor: 1.0 },
          { id: "u_shape", label: "U-shaped", priceFactor: 1.28 },
          { id: "island", label: "With island unit", priceFactor: 1.55 },
        ],
      },
      { id: "kitchen_length_ft", label: "Total cabinet run", type: "number", unit: "running ft", default: 12, min: 4, required: true, primaryQuantity: true },
      {
        id: "kitchen_finish",
        label: "Cabinet finish",
        type: "select",
        default: "laminate",
        options: [
          { id: "laminate", label: "Laminate (standard)", priceFactor: 1.0 },
          { id: "acrylic", label: "Acrylic glossy shutters", priceFactor: 1.35 },
          { id: "pu", label: "PU / polyester finish", priceFactor: 1.45 },
          { id: "veneer", label: "Veneer + polish", priceFactor: 1.55 },
        ],
      },
      { id: "kitchen_counter", label: "Countertop", type: "select", default: "granite", options: [
        { id: "granite", label: "Granite", priceFactor: 1.0 },
        { id: "quartz", label: "Quartz / engineered stone", priceFactor: 1.4 },
        { id: "solid_surface", label: "Solid surface (Corian-type)", priceFactor: 1.55 },
      ]},
      { id: "kitchen_appliances", label: "Appliance provision", type: "multiselect", default: [], options: [
        { id: "chimney", label: "Chimney + hob cutout", priceFactor: 1.08 },
        { id: "builtin_oven", label: "Built-in oven / microwave niche", priceFactor: 1.06 },
        { id: "dishwasher", label: "Dishwasher space", priceFactor: 1.04 },
      ]},
      { id: "dado_tiles", label: "Kitchen wall dado tiles", type: "select", default: "2ft", options: [
        { id: "none", label: "No dado", priceFactor: 0.92 },
        { id: "2ft", label: "2 ft dado above counter", priceFactor: 1.0 },
        { id: "full", label: "Full height dado", priceFactor: 1.18 },
      ]},
    ],
  },

  bathrooms: {
    title: "Bathroom",
    intro: "Per bathroom — fixtures and tile coverage matter.",
    fields: [
      { id: "bathroom_count", label: "Number of bathrooms", type: "number", default: 2, min: 1, required: true, primaryQuantity: true },
      {
        id: "bathroom_scope",
        label: "Scope per bathroom",
        type: "select",
        default: "full_reno",
        options: [
          { id: "fixtures_only", label: "Fixtures only (keep tiles)", priceFactor: 0.55 },
          { id: "partial", label: "Partial upgrade", priceFactor: 0.78 },
          { id: "full_reno", label: "Full renovation (tiles + fixtures)", priceFactor: 1.0 },
        ],
      },
      { id: "sanitary_brand", label: "Sanitaryware grade", type: "select", default: "mid", options: [
        { id: "budget", label: "Budget / local brands", priceFactor: 0.75 },
        { id: "mid", label: "Mid-range (Parryware/Hindware/Jaguar)", priceFactor: 1.0 },
        { id: "premium", label: "Premium (Kohler/Toto/Grohe-class)", priceFactor: 1.65 },
      ]},
      { id: "shower_type", label: "Shower / bath", type: "select", default: "shower", options: [
        { id: "shower", label: "Shower cubicle / partition", priceFactor: 1.0 },
        { id: "bathtub", label: "Bathtub", priceFactor: 1.35 },
        { id: "basic", label: "Hand shower only", priceFactor: 0.88 },
      ]},
      { id: "wall_tiles_height", label: "Wall tile height", type: "select", default: "7ft", options: [
        { id: "4ft", label: "Up to 4 ft (dado)", priceFactor: 0.85 },
        { id: "7ft", label: "Up to 7 ft (standard)", priceFactor: 1.0 },
        { id: "full", label: "Floor to ceiling", priceFactor: 1.22 },
      ]},
    ],
  },

  wardrobes: {
    title: "Wardrobes",
    fields: [
      { id: "wardrobe_count", label: "Number of wardrobes", type: "number", default: 3, min: 1, required: true, primaryQuantity: true },
      { id: "wardrobe_type", label: "Type", type: "select", default: "swing", options: [
        { id: "swing", label: "Swing door", priceFactor: 1.0 },
        { id: "sliding", label: "Sliding door", priceFactor: 1.18 },
        { id: "walkin", label: "Walk-in closet", priceFactor: 1.75 },
      ]},
      { id: "wardrobe_finish", label: "Finish", type: "select", default: "laminate", options: [
        { id: "laminate", label: "Laminate", priceFactor: 1.0 },
        { id: "membrane", label: "Membrane / acrylic", priceFactor: 1.25 },
        { id: "veneer", label: "Veneer", priceFactor: 1.4 },
      ]},
      { id: "avg_width_ft", label: "Average width per wardrobe", type: "number", unit: "ft", default: 6, min: 3 },
    ],
  },

  "false-ceiling": {
    title: "False Ceiling",
    fields: [
      { id: "ceiling_area_sqft", label: "Ceiling area", type: "number", unit: "sq ft", default: 400, min: 1, required: true, primaryQuantity: true },
      { id: "ceiling_type", label: "Ceiling type", type: "select", default: "gypsum", options: [
        { id: "gypsum", label: "Gypsum board (standard)", priceFactor: 1.0 },
        { id: "pop", label: "POP (plaster of Paris)", priceFactor: 0.92 },
        { id: "grid", label: "Grid / PVC (utility areas)", priceFactor: 0.78 },
        { id: "designer", label: "Designer / cove / multi-level", priceFactor: 1.55 },
      ]},
      { id: "include_cove", label: "Cove lighting provision", type: "select", default: "some", options: [
        { id: "no", label: "None", priceFactor: 0.95 },
        { id: "some", label: "Living / dining cove", priceFactor: 1.0 },
        { id: "all", label: "All major rooms", priceFactor: 1.15 },
      ]},
    ],
  },

  electrical: {
    title: "Electrical",
    fields: [
      { id: "built_up_sqft", label: "Home built-up area", type: "number", unit: "sq ft", default: 1500, min: 200, required: true, primaryQuantity: true },
      { id: "electrical_scope", label: "Scope", type: "select", default: "full_wiring", options: [
        { id: "points_only", label: "Add points only (existing wiring)", priceFactor: 0.45 },
        { id: "partial", label: "Partial re-wiring", priceFactor: 0.72 },
        { id: "full_wiring", label: "Complete house wiring", priceFactor: 1.0 },
      ]},
      { id: "mcb_panel", label: "Distribution board", type: "select", default: "standard", options: [
        { id: "basic", label: "Basic MCB board", priceFactor: 0.88 },
        { id: "standard", label: "RCBO / branded panel", priceFactor: 1.0 },
        { id: "premium", label: "Premium panel + surge protection", priceFactor: 1.25 },
      ]},
      { id: "light_points", label: "Light points (approx.)", type: "number", default: 20, min: 1 },
      { id: "power_sockets", label: "Power sockets (approx.)", type: "number", default: 25, min: 1 },
      { id: "ac_provision", label: "AC points", type: "number", default: 3, min: 0 },
    ],
  },

  plumbing: {
    title: "Plumbing",
    fields: [
      { id: "plumbing_bathrooms", label: "Bathrooms served", type: "number", default: 2, min: 1, required: true },
      { id: "plumbing_scope", label: "Scope", type: "select", default: "full", options: [
        { id: "repair", label: "Repairs / point fixes", priceFactor: 0.35 },
        { id: "partial", label: "Partial replacement", priceFactor: 0.7 },
        { id: "full", label: "Complete new plumbing", priceFactor: 1.0 },
      ]},
      { id: "pipe_type", label: "Pipe material", type: "select", default: "cpvc", options: [
        { id: "cpvc", label: "CPVC (standard)", priceFactor: 1.0 },
        { id: "upvc", label: "UPVC / SWR drainage", priceFactor: 0.95 },
        { id: "pex", label: "PEX / multilayer (premium)", priceFactor: 1.22 },
      ]},
      { id: "water_heater_points", label: "Geyser / solar points", type: "number", default: 2, min: 0 },
    ],
  },

  waterproofing: {
    title: "Waterproofing",
    fields: [
      { id: "waterproof_area_sqft", label: "Area to treat", type: "number", unit: "sq ft", default: 300, min: 1, required: true, primaryQuantity: true },
      { id: "waterproof_zone", label: "Zone", type: "select", default: "terrace", required: true, options: [
        { id: "bathroom", label: "Bathroom / wet area", priceFactor: 1.1 },
        { id: "terrace", label: "Terrace / roof", priceFactor: 1.0 },
        { id: "basement", label: "Basement / retaining wall", priceFactor: 1.35 },
        { id: "balcony", label: "Balcony", priceFactor: 0.95 },
        { id: "tank", label: "Water tank / sump", priceFactor: 1.15 },
      ]},
      { id: "waterproof_system", label: "System", type: "select", default: "membrane", options: [
        { id: "coating", label: "Liquid coating (basic)", priceFactor: 0.82 },
        { id: "membrane", label: "Membrane + coating (standard)", priceFactor: 1.0 },
        { id: "premium", label: "Multi-layer branded system", priceFactor: 1.35 },
      ]},
    ],
  },

  lighting: {
    title: "Lighting",
    fields: [
      { id: "light_points", label: "Total light points", type: "number", default: 18, min: 1, required: true, primaryQuantity: true },
      { id: "lighting_type", label: "Lighting mix", type: "multiselect", default: ["led_downlight"], options: [
        { id: "led_downlight", label: "LED downlights" },
        { id: "chandelier", label: "Chandelier / feature light", priceFactor: 1.12 },
        { id: "cove_led", label: "Cove / strip LED", priceFactor: 1.08 },
        { id: "outdoor", label: "Outdoor / gate lights", priceFactor: 1.06 },
        { id: "smart", label: "Smart / dimmable", priceFactor: 1.2 },
      ]},
      { id: "light_brand_tier", label: "Fixture grade", type: "select", default: "mid", options: [
        { id: "budget", label: "Budget", priceFactor: 0.78 },
        { id: "mid", label: "Mid-range", priceFactor: 1.0 },
        { id: "premium", label: "Premium designer", priceFactor: 1.45 },
      ]},
    ],
  },

  "brickwork-plastering": {
    title: "Brickwork & Plastering",
    fields: [
      { id: "wall_area_sqft", label: "Wall area (both sides)", type: "number", unit: "sq ft", default: 2000, min: 100, required: true, primaryQuantity: true },
      { id: "brick_type", label: "Wall material", type: "select", default: "aac", options: [
        { id: "red_brick", label: "Red brick", priceFactor: 1.0 },
        { id: "aac", label: "AAC blocks", priceFactor: 1.08 },
        { id: "solid_block", label: "Solid concrete block", priceFactor: 1.05 },
      ]},
      { id: "plaster_type", label: "Plaster", type: "select", default: "internal_external", options: [
        { id: "internal_only", label: "Internal only", priceFactor: 0.72 },
        { id: "internal_external", label: "Internal + external", priceFactor: 1.0 },
      ]},
    ],
  },

  "anti-termite-treatment": {
    title: "Anti-Termite",
    fields: [
      { id: "treat_area_sqft", label: "Plinth / plot area", type: "number", unit: "sq ft", default: 1500, min: 100, required: true, primaryQuantity: true },
      { id: "treatment_type", label: "Treatment", type: "select", default: "pre_construction", options: [
        { id: "pre_construction", label: "Pre-construction (before flooring)", priceFactor: 1.0 },
        { id: "post_injection", label: "Post-construction drill & inject", priceFactor: 1.45 },
      ]},
    ],
  },

  landscaping: {
    title: "Landscaping",
    fields: [
      { id: "garden_area_sqft", label: "Garden / lawn area", type: "number", unit: "sq ft", default: 400, min: 50, required: true, primaryQuantity: true },
      { id: "landscape_scope", label: "Scope", type: "multiselect", default: ["lawn"], options: [
        { id: "lawn", label: "Lawn / turf" },
        { id: "plants", label: "Plants & shrubs", priceFactor: 1.1 },
        { id: "paving", label: "Paving / stepping stones", priceFactor: 1.12 },
        { id: "irrigation", label: "Drip irrigation", priceFactor: 1.15 },
        { id: "lighting", label: "Garden lighting", priceFactor: 1.08 },
      ]},
    ],
  },

  solar: {
    title: "Solar",
    fields: [
      { id: "monthly_bill", label: "Avg. monthly electricity bill", type: "number", unit: "₹", default: 3000, min: 500, required: true },
      { id: "system_size_kw", label: "System size (if known)", type: "number", unit: "kW", default: 3, min: 1, primaryQuantity: true },
      { id: "solar_type", label: "System type", type: "select", default: "ongrid", options: [
        { id: "ongrid", label: "On-grid (net metering)", priceFactor: 1.0 },
        { id: "hybrid", label: "Hybrid + battery backup", priceFactor: 1.55 },
        { id: "offgrid", label: "Off-grid", priceFactor: 1.35 },
      ]},
    ],
  },

  cctv: {
    title: "CCTV",
    fields: [
      { id: "camera_count", label: "Number of cameras", type: "number", default: 4, min: 1, required: true, primaryQuantity: true },
      { id: "cctv_resolution", label: "Camera grade", type: "select", default: "1080p", options: [
        { id: "720p", label: "720p basic", priceFactor: 0.78 },
        { id: "1080p", label: "1080p Full HD", priceFactor: 1.0 },
        { id: "4k", label: "4K / AI cameras", priceFactor: 1.45 },
      ]},
      { id: "storage_days", label: "Recording retention", type: "select", default: "15", options: [
        { id: "7", label: "7 days", priceFactor: 0.88 },
        { id: "15", label: "15 days", priceFactor: 1.0 },
        { id: "30", label: "30 days", priceFactor: 1.22 },
      ]},
    ],
  },

  "home-automation": {
    title: "Home Automation",
    fields: [
      { id: "automation_rooms", label: "Rooms / zones to automate", type: "number", default: 4, min: 1, required: true, primaryQuantity: true },
      { id: "automation_features", label: "Features", type: "multiselect", default: ["lighting"], options: [
        { id: "lighting", label: "Smart lighting" },
        { id: "ac", label: "AC control", priceFactor: 1.15 },
        { id: "curtains", label: "Motorized curtains", priceFactor: 1.12 },
        { id: "security", label: "Smart locks / sensors", priceFactor: 1.18 },
        { id: "voice", label: "Voice assistant integration", priceFactor: 1.06 },
      ]},
      { id: "automation_brand", label: "System tier", type: "select", default: "mid", options: [
        { id: "budget", label: "Wi-Fi devices (budget)", priceFactor: 0.75 },
        { id: "mid", label: "Mixed wired / Wi-Fi", priceFactor: 1.0 },
        { id: "premium", label: "KNX / wired premium", priceFactor: 1.85 },
      ]},
    ],
  },

  "interior-design": {
    title: "Interior Design",
    fields: [
      { id: "design_area_sqft", label: "Area to design", type: "number", unit: "sq ft", default: 1500, min: 200, required: true, primaryQuantity: true },
      { id: "design_scope", label: "Deliverables", type: "multiselect", default: ["layout", "3d"], options: [
        { id: "layout", label: "Space planning & layout" },
        { id: "3d", label: "3D views", priceFactor: 1.15 },
        { id: "material", label: "Material & finish selection", priceFactor: 1.1 },
        { id: "supervision", label: "Site supervision visits", priceFactor: 1.2 },
      ]},
    ],
  },

  "railings-staircase": {
    title: "Railings & Staircase",
    fields: [
      { id: "staircase_count", label: "Staircase flights", type: "number", default: 1, min: 1, required: true, primaryQuantity: true },
      { id: "railing_material", label: "Railing material", type: "select", default: "ms", options: [
        { id: "ms", label: "MS painted", priceFactor: 1.0 },
        { id: "ss", label: "Stainless steel", priceFactor: 1.35 },
        { id: "glass", label: "Glass railing", priceFactor: 1.55 },
        { id: "wood", label: "Wood", priceFactor: 1.25 },
      ]},
      { id: "railing_running_ft", label: "Railing length (approx.)", type: "number", unit: "running ft", default: 20, min: 5 },
    ],
  },

  "compound-wall-gate": {
    title: "Compound Wall & Gate",
    fields: [
      { id: "wall_running_ft", label: "Compound wall length", type: "number", unit: "running ft", default: 80, min: 10, required: true, primaryQuantity: true },
      { id: "wall_height_ft", label: "Wall height", type: "number", unit: "ft", default: 7, min: 4 },
      { id: "gate_type", label: "Main gate", type: "select", default: "ms_sliding", options: [
        { id: "ms_swing", label: "MS swing gate", priceFactor: 0.9 },
        { id: "ms_sliding", label: "MS sliding gate", priceFactor: 1.0 },
        { id: "designer", label: "Designer / automation-ready gate", priceFactor: 1.45 },
      ]},
    ],
  },

  "borewell-water-tank": {
    title: "Borewell & Water Tank",
    fields: [
      { id: "borewell_depth_ft", label: "Expected bore depth", type: "number", unit: "ft", default: 400, min: 100, required: true, primaryQuantity: true },
      { id: "tank_capacity_l", label: "Overhead tank capacity", type: "select", default: "1000", options: [
        { id: "500", label: "500 L", priceFactor: 0.85 },
        { id: "1000", label: "1000 L", priceFactor: 1.0 },
        { id: "2000", label: "2000 L+", priceFactor: 1.25 },
      ]},
      { id: "submersible_hp", label: "Pump size", type: "select", default: "1hp", options: [
        { id: "0.5hp", label: "0.5 HP", priceFactor: 0.88 },
        { id: "1hp", label: "1 HP", priceFactor: 1.0 },
        { id: "2hp", label: "2 HP", priceFactor: 1.22 },
      ]},
    ],
  },

  "septic-drainage": {
    title: "Septic & Drainage",
    fields: [
      { id: "septic_users", label: "Persons served (household size)", type: "number", default: 5, min: 2, required: true, primaryQuantity: true },
      { id: "septic_type", label: "System", type: "select", default: "septic_tank", options: [
        { id: "septic_tank", label: "Septic tank + soak pit", priceFactor: 1.0 },
        { id: "stp", label: "Small STP (society-grade)", priceFactor: 1.65 },
      ]},
    ],
  },

  cleaning: {
    title: "Post-Construction Cleaning",
    fields: [
      { id: "clean_area_sqft", label: "Area to clean", type: "number", unit: "sq ft", default: 1500, min: 100, required: true, primaryQuantity: true },
      { id: "clean_depth", label: "Cleaning level", type: "select", default: "deep", options: [
        { id: "basic", label: "Basic sweep & wipe", priceFactor: 0.65 },
        { id: "standard", label: "Standard post-civil clean", priceFactor: 0.85 },
        { id: "deep", label: "Deep clean (move-in ready)", priceFactor: 1.0 },
      ]},
    ],
  },

  "architectural-design": {
    title: "Architectural Design",
    fields: [
      { id: "plot_area_sqyd", label: "Plot size", type: "number", unit: "sq yd", default: 200, min: 50, required: true },
      { id: "floors_planned", label: "Floors planned", type: "number", default: 2, min: 1, required: true, primaryQuantity: true },
      { id: "arch_deliverables", label: "Deliverables", type: "multiselect", default: ["floor_plan", "elevation"], options: [
        { id: "floor_plan", label: "Floor plans" },
        { id: "elevation", label: "3D elevation", priceFactor: 1.12 },
        { id: "vastu", label: "Vastu revision", priceFactor: 1.06 },
        { id: "interior_layout", label: "Interior layout support", priceFactor: 1.15 },
      ]},
    ],
  },

  "structural-engineering": {
    title: "Structural Engineering",
    fields: [
      { id: "struct_built_up_sqft", label: "Built-up area", type: "number", unit: "sq ft", default: 2000, min: 500, required: true, primaryQuantity: true },
      { id: "struct_floors", label: "Floors", type: "number", default: 2, min: 1, required: true },
      { id: "soil_included", label: "Soil test included?", type: "select", default: "no", options: [
        { id: "no", label: "Drawings only", priceFactor: 1.0 },
        { id: "yes", label: "Include soil test coordination", priceFactor: 1.08 },
      ]},
    ],
  },

  "building-approvals": {
    title: "Building Approvals",
    fields: [
      { id: "approval_floors", label: "Floors to approve", type: "number", default: 2, min: 1, required: true, primaryQuantity: true },
      { id: "approval_type", label: "Approval type", type: "select", default: "building_plan", options: [
        { id: "building_plan", label: "Building plan sanction", priceFactor: 1.0 },
        { id: "layout", label: "Layout / sub-division", priceFactor: 0.85 },
        { id: "commercial", label: "Commercial / mixed use", priceFactor: 1.35 },
      ]},
    ],
  },

  "soil-testing": {
    title: "Soil Testing",
    fields: [
      { id: "bore_holes", label: "Number of bore holes", type: "number", default: 2, min: 1, required: true, primaryQuantity: true },
      { id: "test_depth_m", label: "Test depth", type: "number", unit: "metres", default: 3, min: 1 },
    ],
  },

  "site-preparation": {
    title: "Site Preparation",
    fields: [
      { id: "site_area_sqyd", label: "Plot area", type: "number", unit: "sq yd", default: 200, min: 50, required: true, primaryQuantity: true },
      { id: "site_tasks", label: "Tasks needed", type: "multiselect", default: ["clearing", "marking"], options: [
        { id: "clearing", label: "Clear vegetation & debris" },
        { id: "marking", label: "Layout marking" },
        { id: "fencing", label: "Temporary fencing", priceFactor: 1.1 },
        { id: "office", label: "Site office / storage shed", priceFactor: 1.12 },
      ]},
    ],
  },

  "foundation-rcc": {
    title: "Foundation & RCC",
    fields: [
      { id: "rcc_built_up_sqft", label: "Built-up area", type: "number", unit: "sq ft", default: 2000, min: 500, required: true, primaryQuantity: true },
      { id: "rcc_floors", label: "RCC floors (slabs)", type: "number", default: 2, min: 1, required: true },
      { id: "foundation_type", label: "Foundation type", type: "select", default: "isolated", options: [
        { id: "isolated", label: "Isolated footings (standard)", priceFactor: 1.0 },
        { id: "raft", label: "Raft foundation", priceFactor: 1.35 },
        { id: "pile", label: "Pile foundation", priceFactor: 1.65 },
      ]},
    ],
  },

  "quality-inspection": {
    title: "Quality Inspection",
    fields: [
      { id: "inspection_visits", label: "Number of inspection visits", type: "number", default: 3, min: 1, required: true, primaryQuantity: true },
      { id: "inspection_stages", label: "Stages to cover", type: "multiselect", default: ["foundation", "rcc", "finishing"], options: [
        { id: "foundation", label: "Foundation" },
        { id: "rcc", label: "RCC / structure" },
        { id: "brickwork", label: "Brickwork & MEP" },
        { id: "finishing", label: "Finishing" },
        { id: "handover", label: "Final handover snag list" },
      ]},
    ],
  },
};

export function getServiceScope(slug: string): ServiceScopeDefinition | null {
  return SERVICE_SCOPE_CATALOG[slug] ?? null;
}

export function defaultScopeDetails(slug: string): Record<string, string | number | string[]> {
  const def = getServiceScope(slug);
  if (!def) return {};
  const out: Record<string, string | number | string[]> = {};
  for (const f of def.fields) {
    if (f.default !== undefined) out[f.id] = f.default;
    else if (f.type === "multiselect") out[f.id] = [];
    else if (f.type === "number") out[f.id] = f.min ?? 1;
    else out[f.id] = "";
  }
  return out;
}

export function derivePrimaryQuantity(slug: string, details: Record<string, string | number | string[]>): number {
  const def = getServiceScope(slug);
  if (!def) return 1;

  // Doors: sum all door counts
  if (slug === "doors") {
    return (
      Number(details.main_doors ?? 0) +
      Number(details.bedroom_doors ?? 0) +
      Number(details.bathroom_doors ?? 0) +
      Number(details.other_doors ?? 0)
    ) || 1;
  }

  const primary = def.fields.find((f) => f.primaryQuantity);
  if (primary) {
    const v = details[primary.id];
    return typeof v === "number" ? v : Number(v) || 1;
  }

  return 1;
}

export function computeDetailPriceFactor(slug: string, details: Record<string, string | number | string[]>): number {
  const def = getServiceScope(slug);
  if (!def) return 1;

  let factor = 1;
  for (const field of def.fields) {
    if (!field.options) continue;
    const val = details[field.id];
    if (field.type === "multiselect" && Array.isArray(val)) {
      for (const id of val) {
        const opt = field.options.find((o) => o.id === id);
        if (opt?.priceFactor) factor *= opt.priceFactor;
      }
    } else {
      const opt = field.options.find((o) => o.id === String(val));
      if (opt?.priceFactor) factor *= opt.priceFactor;
    }
  }
  return Math.max(0.4, Math.min(2.5, factor));
}

export function isScopeFormValid(slug: string, details: Record<string, string | number | string[]>): boolean {
  const def = getServiceScope(slug);
  if (!def) return true;
  for (const f of def.fields) {
    if (!f.required) continue;
    const v = details[f.id];
    if (f.type === "multiselect") continue;
    if (v === undefined || v === "" || Number(v) <= 0) return false;
  }
  if (slug === "doors") return derivePrimaryQuantity(slug, details) > 0;
  return true;
}

export function inferMeasureType(slug: string): "area" | "count" | "tier" | "none" {
  const def = getServiceScope(slug);
  if (!def) return "none";
  const primary = def.fields.find((f) => f.primaryQuantity);
  if (!primary) return "none";
  if (primary.unit?.includes("sq")) return "area";
  if (slug === "doors" || slug === "windows" || slug === "bathrooms" || slug === "cctv") return "count";
  if (primary.id.includes("tier") || primary.id.includes("layout")) return "tier";
  return "count";
}
