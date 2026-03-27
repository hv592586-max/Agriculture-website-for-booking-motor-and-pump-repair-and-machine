// Master list of all service types — single source of truth for the whole frontend
export const SERVICE_TYPES = [
  { value: "tractor",               label: "🚜 Tractor",                      category: "Machinery",    desc: "Tractor for ploughing, tilling and field preparation" },
  { value: "crop-cutting-machine",  label: "✂️ Crop Cutting Machine",          category: "Machinery",    desc: "Mechanical harvesting of wheat, rice and other crops" },
  { value: "threshing-machine",     label: "🌾 Threshing Machine",             category: "Machinery",    desc: "Separating grain from harvested crops" },
  { value: "land-levelling",        label: "📐 Land Levelling",                category: "Machinery",    desc: "Grading and levelling farmland with heavy equipment" },
  { value: "pesticide-spraying",    label: "💨 Pesticide Spraying",            category: "Machinery",    desc: "Power sprayer / drone spraying of pesticides & nutrients" },
  { value: "irrigation-pipe-laying",label: "🚿 Irrigation Pipe Laying",        category: "Water Works", desc: "Installing drip, sprinkler or flood irrigation systems" },
  { value: "motor-mechanic",        label: "⚙️ Motor Mechanic",                category: "Water Works", desc: "Repair and servicing of agriculture motors" },
  { value: "pump-mechanic",         label: "🔧 Pump Mechanic",                 category: "Water Works", desc: "Repair and servicing of water pumps and pipes" },
  { value: "bore-well-drilling",    label: "🕳️ Bore Well Drilling",            category: "Water Works", desc: "New bore well drilling and casing" },
  { value: "bore-well-removal",     label: "🔩 Bore Well Removal / Cleaning",  category: "Water Works", desc: "Removing old bore, cleaning or re-drilling existing bore wells" },
  { value: "labour",                label: "👷 Farm Labour",                   category: "Labour",       desc: "Daily wage or seasonal farm workers" },
  { value: "soil-testing",          label: "🧪 Soil Testing",                  category: "Advisory",     desc: "Soil health testing and nutrient analysis" },
  { value: "fertilizer-supply",     label: "🌿 Fertilizer Supply",             category: "Supplies",     desc: "Supply of chemical and organic fertilizers" },
  { value: "seed-supply",           label: "🌱 Seed Supply",                   category: "Supplies",     desc: "Certified seeds supply for all major crops" },
  { value: "transportation",        label: "🚛 Transportation",                category: "Logistics",    desc: "Transporting crops, goods and equipment to/from farm" },
];

// Quick label lookup: value → label string
export const SERVICE_LABEL = SERVICE_TYPES.reduce((acc, s) => { acc[s.value] = s.label; return acc; }, {});

// All unique categories
export const SERVICE_CATEGORIES = [...new Set(SERVICE_TYPES.map(s => s.category))];
