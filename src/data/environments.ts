import { EnvironmentConfig, ScenarioId } from '../types/simulation';

export const ENVIRONMENTS: EnvironmentConfig[] = [
  {
    id: 'home',
    name: 'Residential Home',
    shortLabel: 'Home',
    description: '2BHK apartment layout monitoring kitchen stove, living room wiring, and bedroom.',
    areaSqFt: 950,
    exitPoint: { x: 645, y: 175, label: 'Main Exit' },
    zones: [
      { id: 'kitchen', label: 'Kitchen', x: 24, y: 24, w: 210, h: 165, hazardLabel: 'LPG Stove Flare' },
      { id: 'living', label: 'Living Room', x: 234, y: 24, w: 245, h: 312, hazardLabel: 'AC Socket Short' },
      { id: 'bedroom', label: 'Bedroom', x: 24, y: 189, w: 210, h: 147, hazardLabel: 'Heater Overheat' },
      { id: 'utility', label: 'Utility & Lobby', x: 479, y: 24, w: 177, h: 312, hazardLabel: 'Main Meter Box' },
    ],
    sensors: [
      { id: 'FS-101', zoneId: 'kitchen', label: 'Kitchen Node', x: 129, y: 106 },
      { id: 'FS-102', zoneId: 'living', label: 'Living Node', x: 356, y: 180 },
      { id: 'FS-103', zoneId: 'bedroom', label: 'Bedroom Node', x: 129, y: 262 },
    ],
  },
  {
    id: 'school',
    name: 'School & College Lab',
    shortLabel: 'School / Lab',
    description: 'Classroom and chemistry/IT lab wing protecting students, equipment, and records.',
    areaSqFt: 1800,
    exitPoint: { x: 645, y: 280, label: 'Stairwell Exit' },
    zones: [
      { id: 'chemlab', label: 'Chemistry Lab', x: 24, y: 24, w: 240, h: 175, hazardLabel: 'Burner Spill' },
      { id: 'itlab', label: 'IT Server & Lab', x: 264, y: 24, w: 215, h: 175, hazardLabel: 'UPS Rack Fault' },
      { id: 'classroom', label: 'Lecture Hall', x: 24, y: 199, w: 455, h: 137, hazardLabel: 'Projector Spark' },
      { id: 'corridor', label: 'Main Corridor', x: 479, y: 24, w: 177, h: 312, hazardLabel: 'DB Panel Arc' },
    ],
    sensors: [
      { id: 'FS-201', zoneId: 'chemlab', label: 'Chem Lab Node', x: 144, y: 112 },
      { id: 'FS-202', zoneId: 'itlab', label: 'IT Lab Node', x: 371, y: 112 },
      { id: 'FS-203', zoneId: 'classroom', label: 'Classroom Node', x: 251, y: 268 },
    ],
  },
  {
    id: 'shop',
    name: 'Small Shop & Storage',
    shortLabel: 'Small Shop',
    description: 'Retail storefront and backroom inventory storage with high electrical load.',
    areaSqFt: 720,
    exitPoint: { x: 645, y: 100, label: 'Shutter Exit' },
    zones: [
      { id: 'storage', label: 'Inventory Godown', x: 24, y: 24, w: 250, h: 312, hazardLabel: 'Cardboard Ignition' },
      { id: 'counter', label: 'Billing & Display', x: 274, y: 24, w: 220, h: 190, hazardLabel: 'Inverter Overload' },
      { id: 'service', label: 'Pantry & Panel', x: 274, y: 214, w: 220, h: 122, hazardLabel: 'Wiring Short' },
      { id: 'entrance', label: 'Shop Front', x: 494, y: 24, w: 162, h: 312, hazardLabel: 'Signage Ballast' },
    ],
    sensors: [
      { id: 'FS-301', zoneId: 'storage', label: 'Storage Node', x: 149, y: 180 },
      { id: 'FS-302', zoneId: 'counter', label: 'Counter Node', x: 384, y: 119 },
      { id: 'FS-303', zoneId: 'service', label: 'Panel Node', x: 384, y: 275 },
    ],
  },
  {
    id: 'office',
    name: 'Office & Workspace',
    shortLabel: 'Office',
    description: 'Open-plan workspace, conference cabin, and server closet.',
    areaSqFt: 1450,
    exitPoint: { x: 645, y: 180, label: 'Fire Exit' },
    zones: [
      { id: 'workfloor', label: 'Workstations', x: 24, y: 24, w: 310, h: 205, hazardLabel: 'Power Strip Melt' },
      { id: 'server', label: 'Server Closet', x: 334, y: 24, w: 155, h: 150, hazardLabel: 'Rack Thermal Spike' },
      { id: 'pantry', label: 'Break Pantry', x: 334, y: 174, w: 155, h: 162, hazardLabel: 'Kettle Fault' },
      { id: 'conference', label: 'Meeting Cabin', x: 24, y: 229, w: 310, h: 107, hazardLabel: 'HVAC Duct Heat' },
    ],
    sensors: [
      { id: 'FS-401', zoneId: 'workfloor', label: 'Workfloor Node', x: 179, y: 126 },
      { id: 'FS-402', zoneId: 'server', label: 'Server Node', x: 411, y: 99 },
      { id: 'FS-403', zoneId: 'pantry', label: 'Pantry Node', x: 411, y: 255 },
    ],
  },
  {
    id: 'hospital',
    name: 'Clinic & Hospital Ward',
    shortLabel: 'Hospital',
    description: 'Patient ward, diagnostic room, and medical gas supply area.',
    areaSqFt: 1650,
    exitPoint: { x: 645, y: 180, label: 'Ramp Exit' },
    zones: [
      { id: 'ward', label: 'General Ward', x: 24, y: 24, w: 280, h: 185, hazardLabel: 'Bedside Monitor Arc' },
      { id: 'icu', label: 'ICU & Oxygen Bay', x: 304, y: 24, w: 185, h: 185, hazardLabel: 'O2 Concentrator Heat' },
      { id: 'pharmacy', label: 'Pharmacy Store', x: 24, y: 209, w: 280, h: 127, hazardLabel: 'Fridge Compressor' },
      { id: 'reception', label: 'Nurse Station', x: 304, y: 209, w: 185, h: 127, hazardLabel: 'Switchboard Heat' },
    ],
    sensors: [
      { id: 'FS-501', zoneId: 'ward', label: 'Ward Node', x: 164, y: 116 },
      { id: 'FS-502', zoneId: 'icu', label: 'ICU Node', x: 396, y: 116 },
      { id: 'FS-503', zoneId: 'pharmacy', label: 'Pharmacy Node', x: 164, y: 272 },
    ],
  },
];

export const SCENARIO_PRESETS: {
  id: ScenarioId;
  label: string;
  description: string;
  targetSmoke: number;
  targetTemp: number;
}[] = [
  {
    id: 'normal',
    label: 'Normal Baseline',
    description: 'Safe ambient indoor air (12 ppm smoke, 28 °C).',
    targetSmoke: 12,
    targetTemp: 28,
  },
  {
    id: 'smoldering',
    label: 'Smoldering Wire',
    description: 'Gradual smoke buildup from faulty electrical insulation before open flame.',
    targetSmoke: 235,
    targetTemp: 49,
  },
  {
    id: 'flash_fire',
    label: 'Rapid Ignition',
    description: 'Simultaneous spike in smoke density and thermal heat crossing both thresholds.',
    targetSmoke: 390,
    targetTemp: 84,
  },
  {
    id: 'steam_false_alarm',
    label: 'Cooking Steam Test',
    description: 'Mild particulate haze (95 ppm) without dangerous heat spike — avoids false alarm.',
    targetSmoke: 95,
    targetTemp: 34,
  },
];

export const VENTURE_FINANCIALS = {
  sellingPriceInr: 250,
  manufacturingCostInr: 180,
  profitPerUnitInr: 70,
  marginPercent: 28,
  initialMonthlyUnits: 50,
  monthlyGrowthPercent: 10,
  year1ProjectedRevenueInr: 267304,
  year1OperatingProfitInr: 124049,
  ventureViabilityIndex: 82.22,
};

export const TEAM_MEMBERS = [
  {
    name: 'Vinay Kale',
    role: 'Founder & Developer',
    major: 'Information Technology (IT)',
    skills: 'Project development, hardware-software integration',
  },
  {
    name: 'Vivek Choursiya',
    role: 'Technical Member',
    major: 'Information Technology (IT)',
    skills: 'Project research, sensor architecture',
  },
  {
    name: 'Sarthak Shinde',
    role: 'Research Member',
    major: 'Information Technology (IT)',
    skills: 'Programming basics, market & field validation',
  },
];

export const ROADMAP_PHASES = [
  {
    timeline: 'Months 1–3',
    goal: 'Improve the digital prototype and monitoring dashboard',
    team: '2 Programmers',
    resources: 'Laptop & simulation stack',
    funds: '₹100',
  },
  {
    timeline: 'Months 4–6',
    goal: 'Develop the first working hardware prototype',
    team: 'Hardware team',
    resources: 'MQ-2 smoke & DHT/LM35 temp sensors',
    funds: '₹500',
  },
  {
    timeline: 'Months 7–9',
    goal: 'Test the prototype with selected homes, shops & classrooms',
    team: '1 Testing engineer',
    resources: 'Field test kits',
    funds: '₹500',
  },
  {
    timeline: 'Months 10–12',
    goal: 'Prepare improved final enclosure and go-to-market launch',
    team: '2 Marketing leads',
    resources: 'Packaging & distribution',
    funds: '₹2,000',
  },
];
