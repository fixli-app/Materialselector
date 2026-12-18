import { somaloyDatasheets, somaloyPortfolioCoreLossAt1T100Hz, somaloyVariantBaseIds } from "./somaloyDatasheets";
import { sinteredIronVariants, type SinteredIronVariant, type SinteringAtmosphere, type IronGeometry } from "./sinteredIron";

export interface MaterialProperty {
  name: string;
  value: number;
  unit?: string;
  rawValue?: string;
}

export interface DatasheetCoreLossRow {
  fluxDensityT: number;
  losses: { frequencyHz: number; wattsPerKg: number }[];
}

export interface SomaloyDatasheetRecord {
  sourcePages: number[];
  materialNameForDrawing: string;
  variantLabel?: string;
  additives: string;
  particleSizeClass: string;
  compactionPressureMPa?: number;
  dieTemperature: string;
  heatTreatmentAtmosphere: string;
  heatTreatmentTemperatureC: number;
  densityGPerCm3: number;
  mechanical: {
    transverseRuptureStrengthAmbientMPa?: number;
    transverseRuptureStrengthAt150CMPa: number;
    tensileStrengthMPa?: number;
    tensileYieldStrengthMPa?: number;
    compressiveStrengthMPa?: number;
    compressiveYieldStrengthMPa?: number;
    compressiveUpperYieldStrengthMPa?: number;
    youngsModulusGPa: number;
    poissonsRatio: number;
    impactEnergyJ: number;
  };
  physical: {
    thermalExpansionPerK: number;
    thermalConductivityWPerMK: number;
    resistivityMicroOhmM?: number;
  };
  powder: {
    apparentDensityGPerCm3: number;
    flowSecondsPer50g: number;
    greenDensityGPerCm3: number;
    greenStrengthMPa: number;
    springbackPercent: number;
    heatTreatedDimensionChangePercent: number;
    totalDimensionChangePercent: number;
  };
  magnetic: {
    bAt4000AmT: number;
    bAt10000AmT: number;
    coercivityAm: number;
    maximumRelativePermeability: number;
    magnetisingCurve?: { fieldAm: number; inductionT: number }[];
  };
  coreLossMeasurement: {
    standard: string;
    sampleGeometry: string;
  };
  coreLossAt1T: { frequencyHz: number; wattsPerKg: number }[];
  coreLossAt1T15x15mmAt1kHz?: number;
  coreLossAt01T?: { frequencyHz: number; wattsPerKg: number }[];
  coreLossAt05T?: { frequencyHz: number; wattsPerKg: number }[];
}

export interface MaterialProperties {
  permeability: number;
  coreLossLow: number;
  coreLossHigh: number;
  saturationInduction: number;
  resistivity: number;
  transverseRuptureStrength: number;
  compressibility: number;
  densityAchievable: number;
  thermalResistance: number;
  costEfficiency: number;
  sustainability: number;
}

export interface Material {
  id: string;
  name: string;
  brand: "Somaloy" | "Iron";
  category: string;
  description: string;
  benefits: string[];
  applications: string[];
  industries: string[];
  technologyAreas: string[];
  properties?: Partial<MaterialProperties>;
  alloyComposition: string;
  process: string[];
  dataSheetUrl?: string;
  isRe?: boolean;
  temperatureRange?: string;
  typicalDensity?: string;
  particleSize?: string;
  specifications?: Record<string, string>;
  datasheet?: SomaloyDatasheetRecord;
  scoreProperties?: Partial<Record<ScorePropertyKey, number>>;
  sinteredIron?: SinteredIronVariant;
}

export type ScorePropertyKey =
  | "permeability"
  | "coreLossLow"
  | "coreLoss400"
  | "coreLossLow50"
  | "coreLossLow60"
  | "coreLossHigh"
  | "coreLossHigh10k"
  | "coreLossHigh20k"
  | "coreLossHigh30k"
  | "saturationInduction"
  | "resistivity"
  | "transverseRuptureStrength";

export const scorePropertyKeys: ScorePropertyKey[] = [
  "permeability",
  "coreLossLow",
  "coreLoss400",
  "coreLossLow50",
  "coreLossLow60",
  "coreLossHigh",
  "coreLossHigh10k",
  "coreLossHigh20k",
  "coreLossHigh30k",
  "saturationInduction",
  "resistivity",
  "transverseRuptureStrength",
];

export interface TechnologyArea {
  id: string;
  name: string;
  description: string;
  subAreas: string[];
  relevantProperties: ScorePropertyKey[];
}

export interface Application {
  id: string;
  name: string;
  description: string;
  industries: string[];
  technologyAreas: string[];
  requiredProperties: ScorePropertyKey[];
  recommendedMaterials: string[];
  challengeScenarios: ChallengeScenario[];
}

export interface ChallengeScenario {
  id: string;
  name: string;
  description: string;
  propertyBoosts: Partial<Record<ScorePropertyKey, number>>;
}

export interface Industry {
  id: string;
  name: string;
  description: string;
}

export const technologyAreas: TechnologyArea[] = [
  {
    id: "soft-magnetics",
    name: "Soft Magnetic Composites",
    description: "Somaloy® technology for electric motors, inductors and transformers with 3D magnetic flux.",
    subAreas: ["Electric motors", "Inductors", "Transformers", "Axial flux machines", "Sensors", "Solenoids"],
    relevantProperties: ["permeability", "coreLossLow", "coreLossHigh", "saturationInduction", "resistivity", "transverseRuptureStrength"],
  },
];

export const industries: Industry[] = [
  { id: "automotive", name: "Automotive & EV", description: "Traction motors, AC compressors, pumps, DC/DC converters and on-vehicle chargers." },
  { id: "industrial", name: "Industrial", description: "Industrial motor drives, AC compressors, ventilation fans and off-board battery charging." },
  { id: "energy", name: "Energy & Renewables", description: "Solar inverters, wind power generators and energy conversion systems." },
  { id: "electronics", name: "Electronics & Power", description: "Inductors, EMI filters, DC/DC converters and power supplies." },
];

export const applications: Application[] = [
  {
    id: "traction-motors",
    name: "Traction Motors",
    description: "High-performance SMC cores for electric vehicle traction motors, axial and radial flux designs for maximum torque density and efficiency.",
    industries: ["automotive"],
    technologyAreas: ["soft-magnetics"],
    requiredProperties: ["saturationInduction", "coreLossLow", "coreLossHigh", "permeability", "transverseRuptureStrength"],
    recommendedMaterials: ["somaloy-700-7p-75", "somaloy-1000-3p", "somaloy-700-3p", "somaloy-1000-5p", "somaloy-700hr-5p"],
    challengeScenarios: [
      { id: "axial-flux-ev", name: "Axial flux design", description: "Compact 3D flux path for high power density", propertyBoosts: { saturationInduction: 20, permeability: 15 } },
      { id: "thermal-challenge", name: "High thermal load", description: "Sustained high-power operation", propertyBoosts: { transverseRuptureStrength: 15 } },
    ],
  },
  {
    id: "ac-compressors",
    name: "AC Compressor Motors",
    description: "SMC motor cores for air conditioning compressors in automotive and industrial HVAC systems, compact, efficient and vibration-free.",
    industries: ["automotive", "industrial"],
    technologyAreas: ["soft-magnetics"],
    requiredProperties: ["permeability", "coreLossHigh", "saturationInduction"],
    recommendedMaterials: ["somaloy-700-3p", "somaloy-1000-3p", "somaloy-700hr-5p", "somaloy-700-1p"],
    challengeScenarios: [
      { id: "noise-reduction", name: "Low noise / vibration", description: "Smooth operation in cabin or indoor environments", propertyBoosts: {} },
    ],
  },
  {
    id: "pumps",
    name: "Pumps (Cooling, Oil, Water)",
    description: "SMC cores for electric pumps in automotive cooling, oil and water circulation systems. Compact 3D designs reduce size and weight.",
    industries: ["automotive", "industrial"],
    technologyAreas: ["soft-magnetics"],
    requiredProperties: ["permeability", "saturationInduction", "coreLossLow"],
    recommendedMaterials: ["somaloy-700-1p", "somaloy-500-1p", "somaloy-700-3p", "somaloy-700hr-1p"],
    challengeScenarios: [
      { id: "cost-optimized", name: "Cost-optimized design", description: "High-volume production with competitive cost", propertyBoosts: {} },
    ],
  },
  {
    id: "dc-dc-converters",
    name: "DC/DC Converters & On-Board Chargers",
    description: "SMC magnetic cores for DC/DC converters and on-board/off-board chargers, high-frequency operation with minimal losses.",
    industries: ["automotive", "electronics", "industrial"],
    technologyAreas: ["soft-magnetics"],
    requiredProperties: ["coreLossHigh", "resistivity", "permeability", "saturationInduction"],
    recommendedMaterials: ["somaloy-130i-5p", "somaloy-110i-5p", "somaloy-130i-1p", "somaloy-110i-1p"],
    challengeScenarios: [
      { id: "high-switching", name: "High switching frequency", description: "Operation above 10 kHz", propertyBoosts: { coreLossHigh: 30, resistivity: 20 } },
    ],
  },
  {
    id: "industrial-drives",
    name: "Industrial Motor Drives",
    description: "SMC stator and rotor cores for industrial servo motors, variable-speed drives and automation systems.",
    industries: ["industrial"],
    technologyAreas: ["soft-magnetics"],
    requiredProperties: ["permeability", "coreLossLow", "coreLossHigh", "saturationInduction", "transverseRuptureStrength"],
    recommendedMaterials: ["somaloy-700-7p-75", "somaloy-1000-3p", "somaloy-700-3p", "somaloy-700hr-5p", "somaloy-1000-5p"],
    challengeScenarios: [
      { id: "high-torque", name: "High torque density", description: "Maximum flux for compact motor design", propertyBoosts: { saturationInduction: 20 } },
    ],
  },
  {
    id: "ventilation-fans",
    name: "Ventilation Fans & Blowers",
    description: "SMC motor cores for HVAC ventilation fans, blowers and air handling units. Energy-efficient designs for continuous operation.",
    industries: ["industrial"],
    technologyAreas: ["soft-magnetics"],
    requiredProperties: ["permeability", "coreLossLow", "saturationInduction"],
    recommendedMaterials: ["somaloy-700-1p", "somaloy-500-1p", "somaloy-700-3p", "somaloy-700hr-1p"],
    challengeScenarios: [
      { id: "energy-efficiency", name: "Maximum efficiency", description: "IE4/IE5 efficiency class motors", propertyBoosts: { coreLossLow: 20, permeability: 15 } },
    ],
  },
  {
    id: "solar-power",
    name: "Solar Inverters & Renewables",
    description: "SMC cores for solar inverter inductors, wind power generators and energy conversion systems requiring high efficiency.",
    industries: ["energy"],
    technologyAreas: ["soft-magnetics"],
    requiredProperties: ["coreLossHigh", "resistivity", "permeability", "saturationInduction"],
    recommendedMaterials: ["somaloy-130i-5p", "somaloy-110i-5p", "somaloy-700hr-5p", "somaloy-1000-5p"],
    challengeScenarios: [
      { id: "compact-design", name: "Compact design", description: "Maximize power density in limited space", propertyBoosts: { saturationInduction: 25 } },
    ],
  },
  {
    id: "inductors",
    name: "Inductors & Transformers",
    description: "SMC materials for power inductors, chokes and transformers with high energy density and low losses at medium-to-high frequencies.",
    industries: ["electronics", "energy"],
    technologyAreas: ["soft-magnetics"],
    requiredProperties: ["permeability", "coreLossHigh", "saturationInduction", "resistivity"],
    recommendedMaterials: ["somaloy-130i-5p", "somaloy-110i-5p", "somaloy-700hr-5p", "somaloy-1000-5p"],
    challengeScenarios: [
      { id: "dc-bias", name: "High DC bias", description: "Maintain permeability under DC pre-magnetization", propertyBoosts: { permeability: 20, saturationInduction: 15 } },
      { id: "emi-filter", name: "EMI filtering", description: "Broad frequency suppression", propertyBoosts: { coreLossHigh: 20, resistivity: 15 } },
    ],
  },
  {
    id: "sensors-solenoids",
    name: "Sensors & Solenoids",
    description: "SMC components for magnetic sensors, solenoids and actuators, 3D flux capability enables innovative designs.",
    industries: ["automotive", "electronics", "industrial"],
    technologyAreas: ["soft-magnetics"],
    requiredProperties: ["permeability", "saturationInduction"],
    recommendedMaterials: ["somaloy-700-1p", "somaloy-130i-1p", "somaloy-500-1p"],
    challengeScenarios: [
      { id: "fast-response", name: "Fast response", description: "Quick magnetic switching for actuators", propertyBoosts: { resistivity: 20, coreLossHigh: 15 } },
    ],
  },
];

const defaultProps = (): MaterialProperties => ({
  permeability: 0, coreLossLow: 0, coreLossHigh: 0,
  saturationInduction: 0, resistivity: 0, transverseRuptureStrength: 0,
  compressibility: 0, densityAchievable: 0,
  thermalResistance: 0, costEfficiency: 0, sustainability: 0,
});

// ============ MATERIALS ============
// All data from official Höganäs datasheets (800 MPa compaction, IEC 60404)
// Normalized property scores 0–100 based on Somaloy portfolio range

const materialRecords: Material[] = [
  // =============================================
  // COATED SOMALOY, 7P (Next generation, water-based coating, lowest losses)
  // Somaloy 700 7P is offered in several density variants. The achievable
  // density (7Pn) is the key differentiator, each density gives a different
  // balance of magnetic strength, losses and mechanical robustness.
  // =============================================

  // --- Somaloy 700 7P, 7.30 g/cm³ (0.3% 7P Lube) ---
  {
    id: "somaloy-700-7p-73",
    name: "Somaloy 700 7P 7.30 g/cm³",
    brand: "Somaloy",
    category: "Coated SMC, 7P",
    description: "Next-generation Somaloy 700 7P at 7.30 g/cm³ density (0.3% 7P Lube). Innovative water-based coating delivering the lowest core losses in the Somaloy range. This lower-density variant maximises die-fill and formability for complex geometries. Heat treated in N₂ + 1% O₂ at 620°C.",
    benefits: ["Water-based sustainable coating", "Lowest core losses in Somaloy range", "Excellent thermal conductivity (42 W/m·K)", "Good formability for complex parts"],
    applications: ["High-efficiency electric motors", "Axial flux machines", "Traction motors", "Generators"],
    industries: ["automotive", "industrial", "energy"],
    technologyAreas: ["soft-magnetics"],
    properties: {
      ...defaultProps(),
      permeability: 46,        // μmax 420
      coreLossLow: 90,         // 7.2 W/kg @1T/100Hz
      coreLossHigh: 91,        // 94 W/kg @1T/1kHz
      saturationInduction: 66, // 1.44 T @10kA/m
      resistivity: 55,
      transverseRuptureStrength: 44, // 55 MPa (up to 120 with curing)
      compressibility: 85,
      densityAchievable: 71,   // 7.30 g/cm³
      thermalResistance: 76,   // HT 620°C
      costEfficiency: 55,
      sustainability: 90,
    },
    alloyComposition: "Iron powder, 7P water-based insulating coating, 0.3% 7P Lube",
    process: ["Compaction at 100°C die (die-wall lubrication)", "Heat treatment in N₂ + 1% O₂ at 620°C"],
    dataSheetUrl: "https://www.hoganas.com/globalassets/downloads/libary/somaloy_7p-material-data_3786hog.pdf",
    temperatureRange: "HT 620°C (N₂ + 1% O₂)",
    typicalDensity: "7.30 g/cm³",
    particleSize: "Somaloy 700 base powder",
    specifications: {
      "Density": "7.30 g/cm³",
      "μmax": "420",
      "B@4kA/m": "1.16 T",
      "B@10kA/m": "1.44 T",
      "Hc": "137 A/m",
      "TRS": "55 MPa",
      "Thermal conductivity": "42 W/m·K",
      "Core loss 1T/100Hz": "7.2 W/kg",
      "Core loss 1T/400Hz": "32 W/kg",
      "Core loss 1T/1kHz": "94 W/kg",
    },
  },

  // --- Somaloy 700 7P, 7.40 g/cm³ (A) (0.3–0.4% 7P Lube) ---
  {
    id: "somaloy-700-7p-74a",
    name: "Somaloy 700 7P 7.40 g/cm³ (A)",
    brand: "Somaloy",
    category: "Coated SMC, 7P",
    description: "Next-generation Somaloy 700 7P at 7.40 g/cm³ density (0.3–0.4% 7P Lube). Balanced variant combining high permeability and saturation with the low losses of the water-based 7P coating. Ideal all-round grade for efficient electric motors. Heat treated in N₂ + 1% O₂ at 620°C.",
    benefits: ["Balanced magnetics and losses", "Water-based sustainable coating", "High saturation (1.50 T)", "Robust mechanical strength (60 MPa)"],
    applications: ["Traction motors", "Industrial motor drives", "Axial flux machines", "AC compressor motors"],
    industries: ["automotive", "industrial", "energy"],
    technologyAreas: ["soft-magnetics"],
    properties: {
      ...defaultProps(),
      permeability: 50,        // μmax 440
      coreLossLow: 93,         // 6.8 W/kg @1T/100Hz
      coreLossHigh: 93,        // 89 W/kg @1T/1kHz
      saturationInduction: 76, // 1.50 T @10kA/m
      resistivity: 55,
      transverseRuptureStrength: 48, // 60 MPa (up to 120 with curing)
      compressibility: 88,
      densityAchievable: 79,   // 7.40 g/cm³
      thermalResistance: 76,   // HT 620°C
      costEfficiency: 55,
      sustainability: 90,
    },
    alloyComposition: "Iron powder, 7P water-based insulating coating, 0.3–0.4% 7P Lube",
    process: ["Compaction at 100°C die (die-wall lubrication)", "Heat treatment in N₂ + 1% O₂ at 620°C"],
    dataSheetUrl: "https://www.hoganas.com/globalassets/downloads/libary/somaloy_7p-material-data_3786hog.pdf",
    temperatureRange: "HT 620°C (N₂ + 1% O₂)",
    typicalDensity: "7.40 g/cm³",
    particleSize: "Somaloy 700 base powder",
    specifications: {
      "Density": "7.40 g/cm³",
      "μmax": "440",
      "B@4kA/m": "1.22 T",
      "B@10kA/m": "1.50 T",
      "Hc": "137 A/m",
      "TRS": "60 MPa",
      "Thermal conductivity": "37 W/m·K",
      "Core loss 1T/100Hz": "6.8 W/kg",
      "Core loss 1T/400Hz": "30 W/kg",
      "Core loss 1T/1kHz": "89 W/kg",
    },
  },

  // --- Somaloy 700 7P, 7.50 g/cm³ (0.3% 7P Lube) ---
  {
    id: "somaloy-700-7p-75",
    name: "Somaloy 700 7P 7.50 g/cm³",
    brand: "Somaloy",
    category: "Coated SMC, 7P",
    description: "Next-generation Somaloy 700 7P at 7.50 g/cm³ density (0.3% 7P Lube). Highest density variant delivering the highest permeability (μmax 500) and saturation (1.55 T) with the lowest losses of the 7P family. Best choice for maximum torque density in electric machines. Heat treated in N₂ + 1% O₂ at 620°C.",
    benefits: ["Highest μmax in 7P range (500)", "Highest saturation (1.55 T)", "Lowest losses of the 7P family", "Water-based sustainable coating"],
    applications: ["Traction motors", "High-torque industrial drives", "Axial flux machines", "Generators"],
    industries: ["automotive", "industrial", "energy"],
    technologyAreas: ["soft-magnetics"],
    properties: {
      ...defaultProps(),
      permeability: 55,        // μmax 500
      coreLossLow: 95,         // 6.5 W/kg @1T/100Hz
      coreLossHigh: 95,        // 84 W/kg @1T/1kHz
      saturationInduction: 85, // 1.55 T @10kA/m
      resistivity: 55,
      transverseRuptureStrength: 48, // 60 MPa (up to 120 with curing)
      compressibility: 88,
      densityAchievable: 88,   // 7.50 g/cm³
      thermalResistance: 76,   // HT 620°C
      costEfficiency: 55,
      sustainability: 90,
    },
    alloyComposition: "Iron powder, 7P water-based insulating coating, 0.3% 7P Lube",
    process: ["Compaction at 100°C die (die-wall lubrication)", "Heat treatment in N₂ + 1% O₂ at 620°C"],
    dataSheetUrl: "https://www.hoganas.com/globalassets/downloads/libary/somaloy_7p-material-data_3786hog.pdf",
    temperatureRange: "HT 620°C (N₂ + 1% O₂)",
    typicalDensity: "7.50 g/cm³",
    particleSize: "Somaloy 700 base powder",
    specifications: {
      "Density": "7.50 g/cm³",
      "μmax": "500",
      "B@4kA/m": "1.27 T",
      "B@10kA/m": "1.55 T",
      "Hc": "135 A/m",
      "TRS": "60 MPa",
      "Thermal conductivity": "35 W/m·K",
      "Core loss 1T/100Hz": "6.5 W/kg",
      "Core loss 1T/400Hz": "29 W/kg",
      "Core loss 1T/1kHz": "84 W/kg",
    },
  },

  // --- Somaloy 700 7P, 7.40 g/cm³ (B) (0.5% 7P Lube) ---
  {
    id: "somaloy-700-7p-74b",
    name: "Somaloy 700 7P 7.40 g/cm³ (B)",
    brand: "Somaloy",
    category: "Coated SMC, 7P",
    description: "Next-generation Somaloy 700 7P at 7.40 g/cm³ density with higher lubricant content (0.5% 7P Lube). The extra lubrication eases compaction of demanding geometries while retaining the low losses and water-based coating of the 7P family. Heat treated in N₂ + 1% O₂ at 620°C.",
    benefits: ["Higher lube for easier compaction", "Water-based sustainable coating", "Low core losses", "Robust mechanical strength (60 MPa)"],
    applications: ["Complex motor cores", "Traction motors", "Industrial motor drives", "Axial flux machines"],
    industries: ["automotive", "industrial", "energy"],
    technologyAreas: ["soft-magnetics"],
    properties: {
      ...defaultProps(),
      permeability: 46,        // μmax 420
      coreLossLow: 93,         // 6.8 W/kg @1T/100Hz
      coreLossHigh: 93,        // 89 W/kg @1T/1kHz
      saturationInduction: 75, // 1.49 T @10kA/m
      resistivity: 55,
      transverseRuptureStrength: 48, // 60 MPa (up to 120 with curing)
      compressibility: 88,
      densityAchievable: 79,   // 7.40 g/cm³
      thermalResistance: 76,   // HT 620°C
      costEfficiency: 55,
      sustainability: 90,
    },
    alloyComposition: "Iron powder, 7P water-based insulating coating, 0.5% 7P Lube",
    process: ["Compaction at 100°C die (die-wall lubrication)", "Heat treatment in N₂ + 1% O₂ at 620°C"],
    dataSheetUrl: "https://www.hoganas.com/globalassets/downloads/libary/somaloy_7p-material-data_3786hog.pdf",
    temperatureRange: "HT 620°C (N₂ + 1% O₂)",
    typicalDensity: "7.40 g/cm³",
    particleSize: "Somaloy 700 base powder",
    specifications: {
      "Density": "7.40 g/cm³",
      "μmax": "420",
      "B@4kA/m": "1.19 T",
      "B@10kA/m": "1.49 T",
      "Hc": "136 A/m",
      "TRS": "60 MPa",
      "Thermal conductivity": "37 W/m·K",
      "Core loss 1T/100Hz": "6.8 W/kg",
      "Core loss 1T/400Hz": "30 W/kg",
      "Core loss 1T/1kHz": "89 W/kg",
    },
  },

  // =============================================
  // COATED SOMALOY, 5P (Lowest core losses)
  // =============================================

  // --- Somaloy 700HR 5P, Large particles #40, highest resistivity in 5P ---
  {
    id: "somaloy-700hr-5p",
    name: "Somaloy 700HR 5P",
    brand: "Somaloy",
    category: "Coated SMC, 5P",
    description: "Somaloy 700HR with 5P treatment, lowest core losses in the large particle segment. High resistivity variant (HR) for minimised eddy current losses. Inert atmosphere HT at max 650°C.",
    benefits: ["Lowest core losses in #40 segment", "High resistivity (700 μΩm)", "3D isotropic magnetic flux", "Net-shape manufacturing"],
    applications: ["High-efficiency motors", "Axial flux machines", "Generators", "Inductors"],
    industries: ["automotive", "energy", "electronics"],
    technologyAreas: ["soft-magnetics"],
    properties: {
      ...defaultProps(),
      permeability: 65,       // μmax 600
      coreLossLow: 95,        // 6.6 W/kg @1T/100Hz, best
      coreLossHigh: 92,       // 92 W/kg @1T/1kHz, best in #40
      saturationInduction: 88, // 1.57 T
      resistivity: 58,        // 700 μΩm
      transverseRuptureStrength: 48, // 60 MPa
      compressibility: 88,
      densityAchievable: 88,  // 7.50 g/cm³
      thermalResistance: 80,  // HT 650°C
      costEfficiency: 58,
      sustainability: 75,
    },
    alloyComposition: "Iron powder, 5P insulating coating, Lube 5P (0.3–0.4%)",
    process: ["Compaction 600–800 MPa (heated die)", "Heat treatment in N₂ at max 650°C"],
    dataSheetUrl: "https://www.hoganas.com/globalassets/downloads/libary/somaloy_somaloy-5p-material-data_2274hog.pdf",
    temperatureRange: "HT max 650°C (N₂ atmosphere)",
    typicalDensity: "7.50 g/cm³ @800 MPa",
    particleSize: "#40 mesh (large particles)",
    specifications: {
      "Density": "7.50 g/cm³",
      "μmax": "600",
      "B@10kA/m": "1.57 T",
      "Hc": "120 A/m",
      "Resistivity": "700 μΩm",
      "TRS": "60 MPa",
      "Core loss 1T/100Hz": "6.6 W/kg",
      "Core loss 1T/400Hz": "30 W/kg",
      "Core loss 1T/1kHz": "92 W/kg",
      "Core loss 1T/2kHz": "241 W/kg",
    },
  },

  // --- Somaloy 1000 5P, Large particles #40, highest μmax in 5P ---
  {
    id: "somaloy-1000-5p",
    name: "Somaloy 1000 5P",
    brand: "Somaloy",
    category: "Coated SMC, 5P",
    description: "Somaloy 1000 with 5P treatment, highest permeability among 5P grades. Excellent for motors where magnetic flux density and low losses are both critical.",
    benefits: ["Highest μmax in 5P range (720)", "Low core losses", "High saturation induction", "Excellent for motor design"],
    applications: ["Electric motors", "EV traction motors", "High-performance generators", "Axial flux machines"],
    industries: ["automotive", "energy"],
    technologyAreas: ["soft-magnetics"],
    properties: {
      ...defaultProps(),
      permeability: 75,       // μmax 720
      coreLossLow: 95,        // 6.6 W/kg @1T/100Hz, tied best
      coreLossHigh: 85,       // 103 W/kg @1T/1kHz
      saturationInduction: 90, // 1.59 T
      resistivity: 25,        // 90 μΩm
      transverseRuptureStrength: 52, // 65 MPa
      compressibility: 88,
      densityAchievable: 88,  // 7.52 g/cm³
      thermalResistance: 80,
      costEfficiency: 55,
      sustainability: 75,
    },
    alloyComposition: "Iron powder, 5P insulating coating, Lube 5P (0.3–0.4%)",
    process: ["Compaction 600–800 MPa (heated die)", "Heat treatment in N₂ at max 650°C"],
    dataSheetUrl: "https://www.hoganas.com/globalassets/downloads/libary/somaloy_somaloy-5p-material-data_2274hog.pdf",
    temperatureRange: "HT max 650°C (N₂ atmosphere)",
    typicalDensity: "7.52 g/cm³ @800 MPa",
    particleSize: "#40 mesh (large particles)",
    specifications: {
      "Density": "7.52 g/cm³",
      "μmax": "720",
      "B@10kA/m": "1.59 T",
      "Hc": "124 A/m",
      "Resistivity": "90 μΩm",
      "TRS": "65 MPa",
      "Tensile strength": "20 MPa",
      "Core loss 1T/100Hz": "6.6 W/kg",
      "Core loss 1T/400Hz": "31 W/kg",
      "Core loss 1T/1kHz": "103 W/kg",
    },
  },

  // --- Somaloy 130i 5P, Medium particles #100, high Bsat + high resistivity ---
  {
    id: "somaloy-130i-5p",
    name: "Somaloy 130i 5P",
    brand: "Somaloy",
    category: "Coated SMC, 5P",
    description: "Somaloy 130i with 5P treatment, very high resistivity (20 000 μΩm) and good saturation. Optimized for medium-frequency applications requiring low eddy current losses.",
    benefits: ["Very high resistivity (20 000 μΩm)", "Good Bsat for #100 powder", "Low high-frequency losses", "Suitable for >1 kHz"],
    applications: ["Power inductors", "High-frequency motors", "EMI filters", "DC/DC converters"],
    industries: ["electronics", "energy", "automotive"],
    technologyAreas: ["soft-magnetics"],
    properties: {
      ...defaultProps(),
      permeability: 42,       // μmax 350
      coreLossLow: 88,        // 8.0 W/kg @1T/100Hz
      coreLossHigh: 91,       // 93 W/kg @1T/1kHz
      saturationInduction: 72, // 1.47 T
      resistivity: 95,        // 20 000 μΩm, highest
      transverseRuptureStrength: 30, // 35 MPa
      compressibility: 82,
      densityAchievable: 82,  // 7.44 g/cm³
      thermalResistance: 80,
      costEfficiency: 55,
      sustainability: 72,
    },
    alloyComposition: "Iron powder, 5P organic insulation, Lube 5P (0.3–0.4%)",
    process: ["Compaction 600–800 MPa (heated die)", "Heat treatment in N₂ at max 650°C"],
    dataSheetUrl: "https://www.hoganas.com/globalassets/downloads/libary/somaloy_somaloy-5p-material-data_2274hog.pdf",
    temperatureRange: "HT max 650°C (N₂ atmosphere)",
    typicalDensity: "7.44 g/cm³ @800 MPa",
    particleSize: "#100 mesh (medium particles)",
    specifications: {
      "Density": "7.44 g/cm³",
      "μmax": "350",
      "B@10kA/m": "1.47 T",
      "Hc": "153 A/m",
      "Resistivity": "20 000 μΩm",
      "TRS": "35 MPa",
      "Tensile strength": "15 MPa",
      "Core loss 1T/100Hz": "8.0 W/kg",
      "Core loss 1T/1kHz": "93 W/kg",
      "Core loss 0.5T/5kHz": "205 W/kg",
      "Core loss 0.1T/10kHz": "24 W/kg",
    },
  },

  // --- Somaloy 110i 5P, Fine particles #200, lowest high-freq losses ---
  {
    id: "somaloy-110i-5p",
    name: "Somaloy 110i 5P",
    brand: "Somaloy",
    category: "Coated SMC, 5P",
    description: "Somaloy 110i with 5P treatment, finest particle size (#200) for lowest high-frequency losses. Extremely high resistivity (18 000 μΩm). Ideal for high-frequency inductors and EMI filtering.",
    benefits: ["Lowest high-freq losses in range", "Very high resistivity (18 000 μΩm)", "Fine particle size for HF", "Excellent for >5 kHz"],
    applications: ["High-frequency inductors", "EMI filters", "Current transformers", "Compact power supplies"],
    industries: ["electronics", "energy"],
    technologyAreas: ["soft-magnetics"],
    properties: {
      ...defaultProps(),
      permeability: 28,       // μmax 220
      coreLossLow: 78,        // 9.9 W/kg @1T/100Hz
      coreLossHigh: 82,       // 108 W/kg @1T/1kHz
      saturationInduction: 48, // 1.33 T
      resistivity: 93,        // 18 000 μΩm
      transverseRuptureStrength: 38, // 42 MPa
      compressibility: 75,
      densityAchievable: 72,  // 7.30 g/cm³
      thermalResistance: 80,
      costEfficiency: 52,
      sustainability: 72,
    },
    alloyComposition: "Iron powder, 5P thin-film insulation, Lube 5P (0.3–0.4%)",
    process: ["Compaction 600–800 MPa (heated die)", "Heat treatment in N₂ at max 650°C"],
    dataSheetUrl: "https://www.hoganas.com/globalassets/downloads/libary/somaloy_somaloy-5p-material-data_2274hog.pdf",
    temperatureRange: "HT max 650°C (N₂ atmosphere)",
    typicalDensity: "7.30 g/cm³ @800 MPa",
    particleSize: "#200 mesh (fine particles)",
    specifications: {
      "Density": "7.30 g/cm³",
      "μmax": "220",
      "B@10kA/m": "1.33 T",
      "Hc": "207 A/m",
      "Resistivity": "18 000 μΩm",
      "TRS": "42 MPa",
      "Tensile strength": "25 MPa",
      "Core loss 1T/100Hz": "9.9 W/kg",
      "Core loss 1T/1kHz": "108 W/kg",
      "Core loss 0.5T/5kHz": "209 W/kg",
      "Core loss 0.1T/10kHz": "18 W/kg",
    },
  },

  // =============================================
  // COATED SOMALOY, 3P (Highest mechanical strength)
  // =============================================

  // --- Somaloy 700HR 3P, #40, high TRS + high resistivity ---
  {
    id: "somaloy-700hr-3p",
    name: "Somaloy 700HR 3P",
    brand: "Somaloy",
    category: "Coated SMC, 3P",
    description: "Somaloy 700HR with 3P treatment, combines high mechanical strength (TRS 120 MPa) with high resistivity (HR variant). Steam treatment at max 530°C.",
    benefits: ["High TRS (120 MPa)", "High resistivity (600 μΩm)", "Steam treatment compatible", "Robust component design"],
    applications: ["Structural motor stators", "EV traction motors", "Generators", "High-stress magnetic parts"],
    industries: ["automotive", "energy"],
    technologyAreas: ["soft-magnetics"],
    properties: {
      ...defaultProps(),
      permeability: 80,       // μmax 770
      coreLossLow: 76,        // 10.4 W/kg @1T/100Hz
      coreLossHigh: 67,       // 130 W/kg @1T/1kHz
      saturationInduction: 88, // 1.57 T
      resistivity: 55,        // 600 μΩm
      transverseRuptureStrength: 85, // 120 MPa
      compressibility: 88,
      densityAchievable: 88,  // 7.52 g/cm³
      thermalResistance: 65,
      costEfficiency: 62,
      sustainability: 74,
    },
    alloyComposition: "Iron powder, 3P insulating coating, Lube 3P (0.3–0.4%)",
    process: ["Compaction 600–800 MPa (heated die 80°C)", "Heat treatment in steam at max 530°C"],
    dataSheetUrl: "https://www.hoganas.com/globalassets/downloads/libary/somaloy_somaloy-3p-material-data_2273hog.pdf",
    temperatureRange: "HT max 530°C (steam atmosphere)",
    typicalDensity: "7.52 g/cm³ @800 MPa",
    particleSize: "#40 mesh (large particles)",
    specifications: {
      "Density": "7.52 g/cm³",
      "μmax": "770",
      "B@10kA/m": "1.57 T",
      "Hc": "225 A/m",
      "Resistivity": "600 μΩm",
      "TRS": "120 MPa",
      "Tensile strength": "65 MPa",
      "Core loss 1T/100Hz": "10.4 W/kg",
      "Core loss 1T/400Hz": "45 W/kg",
      "Core loss 1T/1kHz": "130 W/kg",
      "Core loss 1T/2kHz": "319 W/kg",
    },
  },

  // --- Somaloy 700 3P, #40, highest μmax in 3P, lower resistivity ---
  {
    id: "somaloy-700-3p",
    name: "Somaloy 700 3P",
    brand: "Somaloy",
    category: "Coated SMC, 3P",
    description: "Somaloy 700 with 3P treatment, highest magnetic permeability (μmax 850) and saturation (1.61 T) among 3P grades. Excellent for motor stators requiring both strength and flux.",
    benefits: ["Highest μmax in 3P range (850)", "High Bsat (1.61 T)", "Very high TRS (125 MPa)", "Excellent motor grade"],
    applications: ["Motor stators", "EV traction motors", "Generators", "Structural magnetic parts"],
    industries: ["automotive", "energy"],
    technologyAreas: ["soft-magnetics"],
    properties: {
      ...defaultProps(),
      permeability: 88,       // μmax 850
      coreLossLow: 77,        // 10.2 W/kg @1T/100Hz
      coreLossHigh: 66,       // 132 W/kg @1T/1kHz
      saturationInduction: 92, // 1.61 T
      resistivity: 38,        // 200 μΩm
      transverseRuptureStrength: 88, // 125 MPa
      compressibility: 90,
      densityAchievable: 92,  // 7.57 g/cm³
      thermalResistance: 65,
      costEfficiency: 65,
      sustainability: 74,
    },
    alloyComposition: "Iron powder, 3P insulating coating, Lube 3P (0.3–0.4%)",
    process: ["Compaction 600–800 MPa (heated die 80°C)", "Heat treatment in steam at max 530°C"],
    dataSheetUrl: "https://www.hoganas.com/globalassets/downloads/libary/somaloy_somaloy-3p-material-data_2273hog.pdf",
    temperatureRange: "HT max 530°C (steam atmosphere)",
    typicalDensity: "7.57 g/cm³ @800 MPa",
    particleSize: "#40 mesh (large particles)",
    specifications: {
      "Density": "7.57 g/cm³",
      "μmax": "850",
      "B@10kA/m": "1.61 T",
      "Hc": "217 A/m",
      "Resistivity": "200 μΩm",
      "TRS": "125 MPa",
      "Tensile strength": "65 MPa",
      "Core loss 1T/100Hz": "10.2 W/kg",
      "Core loss 1T/400Hz": "45 W/kg",
      "Core loss 1T/1kHz": "132 W/kg",
      "Core loss 1T/2kHz": "331 W/kg",
    },
  },

  // --- Somaloy 1000 3P, #40, absolute highest μmax (950) and TRS (140) ---
  {
    id: "somaloy-1000-3p",
    name: "Somaloy 1000 3P",
    brand: "Somaloy",
    category: "Coated SMC, 3P",
    description: "Somaloy 1000 with 3P treatment, the highest permeability (μmax 950), highest Bsat (1.63 T) and highest TRS (140 MPa) in the entire Somaloy range. Premium grade for demanding motor applications.",
    benefits: ["Highest μmax in range (950)", "Highest Bsat (1.63 T)", "Highest TRS (140 MPa)", "Premium motor grade"],
    applications: ["EV traction motors", "Industrial servo motors", "High-torque generators", "Premium motor stators"],
    industries: ["automotive", "energy"],
    technologyAreas: ["soft-magnetics"],
    properties: {
      ...defaultProps(),
      permeability: 95,       // μmax 950, absolute highest
      coreLossLow: 76,        // 10.3 W/kg @1T/100Hz
      coreLossHigh: 58,       // 143 W/kg @1T/1kHz
      saturationInduction: 95, // 1.63 T, absolute highest
      resistivity: 22,        // 70 μΩm
      transverseRuptureStrength: 95, // 140 MPa, absolute highest
      compressibility: 90,
      densityAchievable: 90,  // 7.56 g/cm³
      thermalResistance: 65,
      costEfficiency: 52,
      sustainability: 74,
    },
    alloyComposition: "Iron powder, 3P insulating coating, Lube 3P (0.3–0.4%)",
    process: ["Compaction 600–800 MPa (heated die 80°C)", "Heat treatment in steam at max 530°C"],
    dataSheetUrl: "https://www.hoganas.com/globalassets/downloads/libary/somaloy_somaloy-3p-material-data_2273hog.pdf",
    temperatureRange: "HT max 530°C (steam atmosphere)",
    typicalDensity: "7.56 g/cm³ @800 MPa",
    particleSize: "#40 mesh (large particles)",
    specifications: {
      "Density": "7.56 g/cm³",
      "μmax": "950",
      "B@10kA/m": "1.63 T",
      "Hc": "217 A/m",
      "Resistivity": "70 μΩm",
      "TRS": "140 MPa",
      "Tensile strength": "70 MPa",
      "Core loss 1T/100Hz": "10.3 W/kg",
      "Core loss 1T/400Hz": "46 W/kg",
      "Core loss 1T/1kHz": "143 W/kg",
    },
  },

  // =============================================
  // COATED SOMALOY, 1P (Baseline / most economical)
  // =============================================

  // --- Somaloy 700HR 1P, #40, high resistivity baseline ---
  {
    id: "somaloy-700hr-1p",
    name: "Somaloy 700HR 1P",
    brand: "Somaloy",
    category: "Coated SMC, 1P",
    description: "Somaloy 700HR with 1P treatment, economical baseline with high resistivity (1000 μΩm). Simple air atmosphere HT at max 530°C. Available in all mesh sizes.",
    benefits: ["High resistivity (1000 μΩm)", "Most economical HR grade", "Simple air atmosphere HT", "Room temperature die compaction"],
    applications: ["Solenoids", "Sensors", "Cost-sensitive motors", "Actuators"],
    industries: ["automotive", "electronics", "industrial"],
    technologyAreas: ["soft-magnetics"],
    properties: {
      ...defaultProps(),
      permeability: 50,       // μmax 440
      coreLossLow: 78,        // 10.0 W/kg @1T/100Hz
      coreLossHigh: 70,       // 125 W/kg @1T/1kHz
      saturationInduction: 82, // 1.53 T
      resistivity: 65,        // 1000 μΩm
      transverseRuptureStrength: 30, // 35 MPa
      compressibility: 88,
      densityAchievable: 85,  // 7.45 g/cm³
      thermalResistance: 60,
      costEfficiency: 78,
      sustainability: 72,
    },
    alloyComposition: "Iron powder, 1P insulating coating, 0.4% Kenolube",
    process: ["Compaction 600–800 MPa (room temp die)", "Heat treatment in air at max 530°C"],
    dataSheetUrl: "https://www.hoganas.com/globalassets/downloads/libary/somaloy_somaloy-1p-material-data_2272hog.pdf",
    temperatureRange: "HT max 530°C (air)",
    typicalDensity: "7.45 g/cm³ @800 MPa",
    particleSize: "#40 mesh (large particles)",
    specifications: {
      "Density": "7.45 g/cm³",
      "μmax": "440",
      "B@10kA/m": "1.53 T",
      "Hc": "225 A/m",
      "Resistivity": "1000 μΩm",
      "TRS": "35 MPa",
      "Tensile strength": "10 MPa",
      "Core loss 1T/100Hz": "10.0 W/kg",
      "Core loss 1T/400Hz": "43 W/kg",
      "Core loss 1T/1kHz": "125 W/kg",
      "Core loss 1T/2kHz": "307 W/kg",
    },
  },

  // --- Somaloy 700 1P, #40, higher μmax than 700HR ---
  {
    id: "somaloy-700-1p",
    name: "Somaloy 700 1P",
    brand: "Somaloy",
    category: "Coated SMC, 1P",
    description: "Somaloy 700 with 1P treatment, higher permeability and Bsat than 700HR at baseline cost. Good all-round performance for cost-sensitive applications.",
    benefits: ["Higher μmax than 700HR (540)", "Good Bsat (1.56 T)", "Most economical", "Simple air atmosphere HT"],
    applications: ["Solenoids", "Sensors", "Actuators", "Cost-effective motor components"],
    industries: ["automotive", "electronics", "industrial"],
    technologyAreas: ["soft-magnetics"],
    properties: {
      ...defaultProps(),
      permeability: 58,       // μmax 540
      coreLossLow: 78,        // 9.9 W/kg @1T/100Hz
      coreLossHigh: 70,       // 126 W/kg @1T/1kHz
      saturationInduction: 87, // 1.56 T
      resistivity: 48,        // 400 μΩm
      transverseRuptureStrength: 35, // 40 MPa
      compressibility: 88,
      densityAchievable: 85,  // 7.45 g/cm³
      thermalResistance: 60,
      costEfficiency: 82,
      sustainability: 72,
    },
    alloyComposition: "Iron powder, 1P insulating coating, 0.4% Kenolube",
    process: ["Compaction 600–800 MPa (room temp die)", "Heat treatment in air at max 530°C"],
    dataSheetUrl: "https://www.hoganas.com/globalassets/downloads/libary/somaloy_somaloy-1p-material-data_2272hog.pdf",
    temperatureRange: "HT max 530°C (air)",
    typicalDensity: "7.45 g/cm³ @800 MPa",
    particleSize: "#40 mesh (large particles)",
    specifications: {
      "Density": "7.45 g/cm³",
      "μmax": "540",
      "B@10kA/m": "1.56 T",
      "Hc": "210 A/m",
      "Resistivity": "400 μΩm",
      "TRS": "40 MPa",
      "Tensile strength": "15 MPa",
      "Core loss 1T/100Hz": "9.9 W/kg",
      "Core loss 1T/400Hz": "43 W/kg",
      "Core loss 1T/1kHz": "126 W/kg",
      "Core loss 1T/2kHz": "312 W/kg",
    },
  },

  // --- Somaloy 130i 1P, #100, high Bsat baseline ---
  {
    id: "somaloy-130i-1p",
    name: "Somaloy 130i 1P",
    brand: "Somaloy",
    category: "Coated SMC, 1P",
    description: "Somaloy 130i with 1P treatment, medium particle size with high resistivity (8000 μΩm) and good Bsat. Cost-effective option for high-frequency applications.",
    benefits: ["High resistivity (8000 μΩm)", "Good Bsat for #100 (1.40 T)", "Cost-effective", "HF capable"],
    applications: ["Sensors", "Actuators", "Cost-sensitive inductors", "Medium-frequency motors"],
    industries: ["automotive", "electronics", "industrial"],
    technologyAreas: ["soft-magnetics"],
    properties: {
      ...defaultProps(),
      permeability: 35,       // μmax 290
      coreLossLow: 65,        // 12.0 W/kg @1T/100Hz
      coreLossHigh: 66,       // 132 W/kg @1T/1kHz
      saturationInduction: 60, // 1.40 T
      resistivity: 85,        // 8000 μΩm
      transverseRuptureStrength: 28, // 33 MPa
      compressibility: 82,
      densityAchievable: 78,  // 7.35 g/cm³
      thermalResistance: 60,
      costEfficiency: 80,
      sustainability: 70,
    },
    alloyComposition: "Iron powder, 1P organic insulation, 0.5% Kenolube",
    process: ["Compaction 600–800 MPa (room temp die)", "Heat treatment in air at max 530°C"],
    dataSheetUrl: "https://www.hoganas.com/globalassets/downloads/libary/somaloy_somaloy-1p-material-data_2272hog.pdf",
    temperatureRange: "HT max 530°C (air)",
    typicalDensity: "7.35 g/cm³ @800 MPa",
    particleSize: "#100 mesh (medium particles)",
    specifications: {
      "Density": "7.35 g/cm³",
      "μmax": "290",
      "B@10kA/m": "1.40 T",
      "Hc": "260 A/m",
      "Resistivity": "8000 μΩm",
      "TRS": "33 MPa",
      "Tensile strength": "10 MPa",
      "Core loss 1T/100Hz": "12.0 W/kg",
      "Core loss 1T/1kHz": "132 W/kg",
      "Core loss 0.5T/5kHz": "264 W/kg",
      "Core loss 0.1T/10kHz": "29 W/kg",
    },
  },

  // --- Somaloy 500 1P, #100, higher μmax than 130i ---
  {
    id: "somaloy-500-1p",
    name: "Somaloy 500 1P",
    brand: "Somaloy",
    category: "Coated SMC, 1P",
    description: "Somaloy 500 with 1P treatment, medium particle size with high permeability (μmax 500) and good Bsat (1.51 T). Higher TRS than 130i. Cost-effective general-purpose SMC.",
    benefits: ["High μmax for #100 (500)", "Good Bsat (1.51 T)", "Higher TRS (50 MPa)", "Cost-effective"],
    applications: ["Small motors", "Solenoids", "General SMC components", "Sensors"],
    industries: ["automotive", "electronics", "industrial"],
    technologyAreas: ["soft-magnetics"],
    properties: {
      ...defaultProps(),
      permeability: 55,       // μmax 500
      coreLossLow: 62,        // 12.6 W/kg @1T/100Hz
      coreLossHigh: 50,       // 156 W/kg @1T/1kHz
      saturationInduction: 80, // 1.51 T
      resistivity: 22,        // 70 μΩm
      transverseRuptureStrength: 42, // 50 MPa
      compressibility: 82,
      densityAchievable: 80,  // 7.37 g/cm³
      thermalResistance: 60,
      costEfficiency: 78,
      sustainability: 70,
    },
    alloyComposition: "Iron powder, 1P insulating coating, 0.5% Kenolube",
    process: ["Compaction 600–800 MPa (room temp die)", "Heat treatment in air at max 500°C"],
    dataSheetUrl: "https://www.hoganas.com/globalassets/downloads/libary/somaloy_somaloy-1p-material-data_2272hog.pdf",
    temperatureRange: "HT max 500°C (air)",
    typicalDensity: "7.37 g/cm³ @800 MPa",
    particleSize: "#100 mesh (medium particles)",
    specifications: {
      "Density": "7.37 g/cm³",
      "μmax": "500",
      "B@10kA/m": "1.51 T",
      "Hc": "270 A/m",
      "Resistivity": "70 μΩm",
      "TRS": "50 MPa",
      "Tensile strength": "15 MPa",
      "Core loss 1T/100Hz": "12.6 W/kg",
      "Core loss 1T/400Hz": "54 W/kg",
      "Core loss 1T/1kHz": "156 W/kg",
      "Core loss 0.5T/5kHz": "387 W/kg",
    },
  },

  // --- Somaloy 110i 1P, #200, finest particle baseline ---
  {
    id: "somaloy-110i-1p",
    name: "Somaloy 110i 1P",
    brand: "Somaloy",
    category: "Coated SMC, 1P",
    description: "Somaloy 110i with 1P treatment, finest particle size (#200) at baseline cost. Very high resistivity (7600 μΩm) for high-frequency applications.",
    benefits: ["Very high resistivity (7600 μΩm)", "Fine particle for HF", "Most economical #200", "Good for >5 kHz"],
    applications: ["EMI filters", "High-frequency inductors", "Sensors", "Current transformers"],
    industries: ["electronics", "industrial"],
    technologyAreas: ["soft-magnetics"],
    properties: {
      ...defaultProps(),
      permeability: 28,       // μmax 220
      coreLossLow: 52,        // 14.4 W/kg @1T/100Hz
      coreLossHigh: 52,       // 153 W/kg @1T/1kHz
      saturationInduction: 48, // 1.33 T
      resistivity: 84,        // 7600 μΩm
      transverseRuptureStrength: 29, // 34 MPa
      compressibility: 75,
      densityAchievable: 68,  // 7.26 g/cm³
      thermalResistance: 60,
      costEfficiency: 80,
      sustainability: 70,
    },
    alloyComposition: "Iron powder, 1P organic insulation, 0.5% Kenolube",
    process: ["Compaction 600–800 MPa (room temp die)", "Heat treatment in air at max 530°C"],
    dataSheetUrl: "https://www.hoganas.com/globalassets/downloads/libary/somaloy_somaloy-1p-material-data_2272hog.pdf",
    temperatureRange: "HT max 530°C (air)",
    typicalDensity: "7.26 g/cm³ @800 MPa",
    particleSize: "#200 mesh (fine particles)",
    specifications: {
      "Density": "7.26 g/cm³",
      "μmax": "220",
      "B@10kA/m": "1.33 T",
      "Hc": "315 A/m",
      "Resistivity": "7600 μΩm",
      "TRS": "34 MPa",
      "Tensile strength": "15 MPa",
      "Core loss 1T/100Hz": "14.4 W/kg",
      "Core loss 1T/1kHz": "153 W/kg",
      "Core loss 0.5T/5kHz": "276 W/kg",
      "Core loss 0.1T/10kHz": "27 W/kg",
    },
  },

  // =============================================
  // UNCOATED SOFT MAGNETIC POWDERS
  // =============================================

  // --- Fe6.5Si, High-frequency dust cores ---
  {
    id: "fe65si",
    name: "Fe6.5Si",
    brand: "Iron",
    category: "Uncoated, Fe-Si alloy",
    description: "High-alloyed Fe6.5Si powder for soft magnetic high-frequency dust-cores. Excellent DC bias performance, good temperature stability, high saturation flux density and low magnetostriction (low noise). Commonly used un-compacted in insulating binder.",
    benefits: ["Excellent DC bias performance", "Good temperature stability", "High Bsat", "Low magnetostriction (low noise)"],
    applications: ["Dust cores", "High-frequency inductors", "EMI suppression", "Noise-sensitive components"],
    industries: ["electronics", "energy"],
    technologyAreas: ["soft-magnetics"],
    properties: {
      ...defaultProps(),
      permeability: 30,
      coreLossLow: 45,
      coreLossHigh: 70,
      saturationInduction: 65,
      resistivity: 80,
      transverseRuptureStrength: 15,
      compressibility: 30,     // Difficult to compact (1000–2000 MPa)
      densityAchievable: 55,
      thermalResistance: 75,
      costEfficiency: 60,
      sustainability: 65,
    },
    alloyComposition: "Fe, 6.5% Si",
    process: ["High-pressure compaction (1000–2000 MPa)", "Or: admixed in insulating binder"],
    temperatureRange: "Good temperature stability",
    specifications: {
      "Alloy": "Fe + 6.5% Si",
      "Application": "Dust cores, HF inductors",
      "DC Bias": "Excellent",
      "Magnetostriction": "Low (low noise)",
      "Compaction": "1000–2000 MPa (simple shapes)",
    },
  },

  // --- PASC (ASC 100.29 + P), Phosphorus alloyed ---
  {
    id: "pasc-phosphorus",
    name: "PASC (ASC 100.29 + P)",
    brand: "Iron",
    category: "Uncoated, Phosphorus iron",
    description: "ASC 100.29 alloyed with ferro-phosphor for demanding sintered soft magnetic components. Phosphorus alloying increases electric resistivity and improves magnetic and machining properties. Recommended with 0.45% or 0.8% P. MPIF FY-4500 standards.",
    benefits: ["Higher electric resistivity", "Improved magnetic properties", "Good machinability", "MPIF standardized"],
    applications: ["Sintered soft magnetic components", "Stators", "Rotors", "Solenoids"],
    industries: ["automotive", "electronics", "industrial"],
    technologyAreas: ["soft-magnetics"],
    properties: {
      ...defaultProps(),
      permeability: 40,
      coreLossLow: 42,
      coreLossHigh: 32,
      saturationInduction: 60,
      resistivity: 40,
      transverseRuptureStrength: 55,
      compressibility: 85,
      densityAchievable: 82,
      thermalResistance: 50,
      costEfficiency: 75,
      sustainability: 65,
    },
    alloyComposition: "ASC 100.29, 0.45–0.8% Ferro-phosphor",
    process: ["Pressing & Sintering"],
    specifications: {
      "Base powder": "ASC 100.29",
      "Phosphorus": "0.45% P typical",
      "Density": "7.3 g/cm³",
      "Bmax@1200 A/m": "1.36 T",
      "Br": "1.24 T",
      "Hc": "105 A/m",
      "μmax": "4700",
      "Sintering": "1150 °C, 40 min in H₂",
      "Compaction pressure": "785 MPa",
      "0.8% P option at 785 MPa": "Density 7.3 g/cm³; Bmax 1.38 T; Br 1.27 T; Hc 95 A/m; μmax 5600",
      "Standard": "MPIF FY-4500-17Y",
      "Process": "Pressing & Sintering",
    },
  },

  // --- ABC 100.29 + P, Premium phosphorus alloyed ---
  {
    id: "abc-phosphorus",
    name: "ABC 100.29 + P",
    brand: "Iron",
    category: "Uncoated, Phosphorus iron",
    description: "ABC 100.29 alloyed with ferro-phosphor for premium sintered soft magnetic components. Higher density capability than PASC for superior magnetic performance. Recommended with 0.45% P. MPIF FY-8000 standards.",
    benefits: ["Premium magnetic performance", "Higher density capability", "Improved resistivity", "MPIF FY-8000 standard"],
    applications: ["Premium sintered magnetic parts", "High-performance stators", "Precision solenoids"],
    industries: ["automotive", "electronics"],
    technologyAreas: ["soft-magnetics"],
    properties: {
      ...defaultProps(),
      permeability: 45,
      coreLossLow: 45,
      coreLossHigh: 35,
      saturationInduction: 65,
      resistivity: 42,
      transverseRuptureStrength: 60,
      compressibility: 88,
      densityAchievable: 88,
      
      thermalResistance: 50,
      costEfficiency: 68,
      sustainability: 65,
    },
    alloyComposition: "ABC 100.29, 0.45% Ferro-phosphor",
    process: ["Pressing & Sintering"],
    specifications: {
      "Base powder": "ABC 100.30",
      "Phosphorus": "0.45% P",
      "Density": "7.3 g/cm³",
      "Bmax@1200 A/m": "1.36 T",
      "Br": "1.24 T",
      "Hc": "90 A/m",
      "μmax": "5300",
      "Sintering": "1150 °C, 40 min in H₂",
      "Compaction pressure": "785 MPa",
      "Standard": "MPIF FY-8000-15Y",
      "Process": "Pressing & Sintering",
    },
  },

  // --- ASC 100.29, Pure iron powder ---
  {
    id: "asc100-iron",
    name: "ASC 100.29",
    brand: "Iron",
    category: "Uncoated, Pure iron",
    description: "High-purity iron powder for cost-effective sintered soft magnetic components. Pure iron provides highest saturation induction among uncoated grades. MPIF FF-0000 standards.",
    benefits: ["Highest Bsat (pure iron)", "Most cost-effective", "Well-established process", "MPIF standardized"],
    applications: ["Cost-effective magnetic cores", "Solenoids", "Sensors", "General soft magnetic parts"],
    industries: ["automotive", "electronics", "industrial"],
    technologyAreas: ["soft-magnetics"],
    properties: {
      ...defaultProps(),
      permeability: 48,
      coreLossLow: 38,
      coreLossHigh: 25,
      saturationInduction: 75,
      resistivity: 18,
      transverseRuptureStrength: 50,
      compressibility: 92,
      densityAchievable: 90,
      
      thermalResistance: 45,
      costEfficiency: 90,
      sustainability: 65,
    },
    alloyComposition: "Pure iron (ASC 100.29)",
    process: ["Pressing & Sintering"],
    specifications: {
      "Base powder": "ASC 100.29",
      "Purity": "High-purity iron",
      "Density": "7.3 g/cm³",
      "Bmax@1200 A/m": "1.32 T",
      "Br": "1.20 T",
      "Hc": "120 A/m",
      "μmax": "3800",
      "Sintering": "1150 °C, 40 min in H₂",
      "Compaction pressure": "785 MPa",
      "Standard": "MPIF FF-0000-20X",
      "Process": "Pressing & Sintering",
    },
  },
];

const clampScore = (value: number) => Math.round(Math.max(0, Math.min(100, value)));
const scoreHigherIsBetter = (value: number, min: number, max: number) =>
  clampScore(((value - min) / (max - min)) * 100);
const scoreLowerIsBetter = (value: number, min: number, max: number) =>
  clampScore(((max - value) / (max - min)) * 100);

const getInductionAt1200 = (material: Material): { value: number; estimated: boolean } | undefined => {
  const curve = material.datasheet?.magnetic.magnetisingCurve;
  if (curve) {
    const exact = curve.find((point) => point.fieldAm === 1200);
    if (exact) return { value: exact.inductionT, estimated: false };
    const lower = curve.filter((point) => point.fieldAm < 1200).sort((a, b) => b.fieldAm - a.fieldAm)[0];
    const upper = curve.filter((point) => point.fieldAm > 1200).sort((a, b) => a.fieldAm - b.fieldAm)[0];
    if (!lower || !upper) return undefined;
    const fraction = (1200 - lower.fieldAm) / (upper.fieldAm - lower.fieldAm);
    return { value: lower.inductionT + fraction * (upper.inductionT - lower.inductionT), estimated: true };
  }
  const specification = material.specifications?.["Bmax@1200 A/m"];
  if (!specification) return undefined;
  const value = Number.parseFloat(specification);
  return Number.isFinite(value) ? { value, estimated: false } : undefined;
};

export const getScoreProperty = (material: Material, key: ScorePropertyKey, applicationId?: string | null): number | undefined => {
  if (applicationId === "transformers" && key === "permeability") return undefined;
  if (applicationId === "solenoids-actuators" && key === "saturationInduction") {
    const induction = getInductionAt1200(material);
    return induction ? clampScore((induction.value / 1.63) * 100) : undefined;
  }
  if (key === "resistivity") {
    if (material.category.includes("7P") && material.scoreProperties) {
      return material.scoreProperties.resistivity ?? 100;
    }
    if (material.datasheet) {
      return material.datasheet.physical.resistivityMicroOhmM === undefined
        ? undefined
        : material.scoreProperties?.[key];
    }
    if (material.brand === "Iron") return undefined;
  }

  if (["coreLossHigh10k", "coreLossHigh20k", "coreLossHigh30k", "coreLossLow50", "coreLossLow60"].includes(key)) {
    if (!material.datasheet) return undefined;
  }

  return material.scoreProperties ? material.scoreProperties[key] : material.properties?.[key];
};

export interface PropertyDisplayValue {
  value: number;
  label: string;
  barPercent: number;
}

const clampDisplayPercent = (value: number) => clampScore(value);

export const getPropertyDisplayValue = (material: Material, key: ScorePropertyKey, applicationId?: string | null): PropertyDisplayValue | undefined => {
  if (applicationId === "transformers" && key === "permeability") return undefined;
  if (applicationId === "solenoids-actuators" && key === "saturationInduction") {
    const induction = getInductionAt1200(material);
    if (!induction) return undefined;
    return {
      value: induction.value,
      label: `${induction.estimated ? "≈" : ""}${induction.value.toFixed(2)} T`,
      barPercent: clampDisplayPercent((induction.value / 1.63) * 100),
    };
  }
  const datasheet = material.datasheet;

  if (material.brand === "Iron") {
    if (key === "permeability") {
      const value = material.specifications?.["μmax"];
      if (!value) return undefined;
      const numeric = Number.parseFloat(value);
      if (!Number.isFinite(numeric)) return undefined;
      return { value: numeric, label: value, barPercent: clampDisplayPercent((numeric / 950) * 100) };
    }

    if (key === "saturationInduction") {
      const value = material.specifications?.["Bmax@1200 A/m"];
      if (!value) return undefined;
      const numeric = Number.parseFloat(value);
      if (!Number.isFinite(numeric)) return undefined;
      return { value: numeric, label: value, barPercent: clampDisplayPercent((numeric / 1.63) * 100) };
    }

    return undefined;
  }

  if (datasheet) {
    if (key === "permeability") {
      const value = datasheet.magnetic.maximumRelativePermeability;
      return { value, label: String(value), barPercent: clampDisplayPercent((value / 950) * 100) };
    }
    if (key === "coreLossLow") {
      const value = lossAt(datasheet, 100);
      if (value === undefined) return undefined;
      return { value, label: `${value} W/kg`, barPercent: clampDisplayPercent(((14 - value) / 7.5) * 100) };
    }
    if (key === "coreLoss400") {
      const value = lossAt(datasheet, 400);
      if (value === undefined) return undefined;
      return { value, label: `${value} W/kg`, barPercent: clampDisplayPercent(((50 - value) / 44) * 100) };
    }
    if (key === "coreLossHigh10k") {
      const value = datasheet.coreLossAt01T?.find((row) => row.frequencyHz === 10000)?.wattsPerKg;
      if (value === undefined) return undefined;
      return { value, label: `${value} W/kg`, barPercent: clampDisplayPercent(((344 - value) / 317) * 100) };
    }
    if (key === "coreLossHigh20k") {
      const value = datasheet.coreLossAt01T?.find((row) => row.frequencyHz === 20000)?.wattsPerKg;
      if (value === undefined) return undefined;
      return { value, label: `${value} W/kg`, barPercent: clampDisplayPercent(((344 - value) / 317) * 100) };
    }
    if (key === "coreLossHigh30k") {
      const value = datasheet.coreLossAt01T?.find((row) => row.frequencyHz === 30000)?.wattsPerKg;
      if (value === undefined) return undefined;
      return { value, label: `${value} W/kg`, barPercent: clampDisplayPercent(((344 - value) / 317) * 100) };
    }
    if (key === "coreLossLow50") {
      const value = datasheet.coreLossAt05T?.find((row) => row.frequencyHz === 50)?.wattsPerKg;
      if (value === undefined) return undefined;
      return { value, label: `${value} W/kg`, barPercent: clampDisplayPercent(((11 - value) / 10) * 100) };
    }
    if (key === "coreLossLow60") {
      const value = datasheet.coreLossAt05T?.find((row) => row.frequencyHz === 60)?.wattsPerKg;
      if (value === undefined) return undefined;
      return { value, label: `${value} W/kg`, barPercent: clampDisplayPercent(((11 - value) / 10) * 100) };
    }
    if (key === "coreLossHigh") {
      const value = lossAt(datasheet, 1000);
      if (value === undefined) return undefined;
      return { value, label: `${value} W/kg`, barPercent: clampDisplayPercent(((156 - value) / 72) * 100) };
    }
    if (key === "saturationInduction") {
      const value = datasheet.magnetic.bAt10000AmT;
      return { value, label: `${value} T`, barPercent: clampDisplayPercent((value / 1.63) * 100) };
    }
    if (key === "resistivity") {
      if (material.category.includes("7P")) {
        return {
          value: 10000,
          label: "10000+ μΩm",
          barPercent: 100,
        };
      }
      const value = datasheet.physical.resistivityMicroOhmM;
      if (value === undefined) return undefined;
      return { value, label: `${value} μΩm`, barPercent: clampDisplayPercent((value / 20000) * 100) };
    }
    if (key === "transverseRuptureStrength") {
      const value = datasheet.mechanical.transverseRuptureStrengthAmbientMPa
        ?? datasheet.mechanical.transverseRuptureStrengthAt150CMPa;
      if (value === undefined) return undefined;
      return { value, label: `${value} MPa`, barPercent: clampDisplayPercent((value / 140) * 100) };
    }
  }

  const specificationKeyByProperty: Partial<Record<ScorePropertyKey, string>> = {
    permeability: "μmax",
    coreLossLow: "Core loss 1T/100Hz",
    coreLossHigh: "Core loss 1T/1kHz",
    saturationInduction: "B@10kA/m",
    resistivity: "Resistivity",
    transverseRuptureStrength: "TRS",
  };
  const specificationKey = specificationKeyByProperty[key];
  let specification = specificationKey ? material.specifications?.[specificationKey] : undefined;
  if (key === "saturationInduction" && !specification) {
    specification = material.specifications?.["Bmax@1200 A/m"];
  }
  const numeric = specification ? Number.parseFloat(specification.replace(/[^0-9.-]/g, "")) : undefined;

  if (numeric !== undefined && !Number.isNaN(numeric)) {
    const ranges: Partial<Record<ScorePropertyKey, number>> = {
      permeability: 950,
      coreLossLow: 14,
      coreLossHigh: 156,
      saturationInduction: 1.63,
      resistivity: 20000,
      transverseRuptureStrength: 140,
    };
    const range = ranges[key];
    const barPercent = key === "coreLossLow" || key === "coreLossHigh"
      ? clampDisplayPercent(((range! - numeric) / range!) * 100)
      : clampDisplayPercent(range ? (numeric / range) * 100 : 0);
    return { value: numeric, label: specification!, barPercent };
  }

  const score = getScoreProperty(material, key);
  if (score === undefined) return undefined;
  return { value: score, label: String(score), barPercent: clampDisplayPercent(score) };
};

const lossAt = (record: SomaloyDatasheetRecord, frequencyHz: number) =>
  record.coreLossAt1T.find((row) => row.frequencyHz === frequencyHz)?.wattsPerKg;

const specificationsFromDatasheet = (record: SomaloyDatasheetRecord): Record<string, string> => {
  const { mechanical, physical, powder, magnetic } = record;
  const specifications: Record<string, string> = {
    ...(record.variantLabel === "Tall parts"
      ? { "Material": record.materialNameForDrawing.replace(" Tall parts", "") }
      : { "Material name for drawing": record.materialNameForDrawing }),
    "Additive(s)": record.additives,
    "Density": `${record.densityGPerCm3.toFixed(2)} g/cm³`,
    "TRS": `${mechanical.transverseRuptureStrengthAmbientMPa ?? mechanical.transverseRuptureStrengthAt150CMPa} MPa`,
    "Young's modulus": `${mechanical.youngsModulusGPa} GPa`,
    "Poisson's ratio": String(mechanical.poissonsRatio),
    "Impact energy": `${mechanical.impactEnergyJ} J`,
    "Thermal expansion": `${physical.thermalExpansionPerK} K⁻¹`,
    "Thermal conductivity": `${physical.thermalConductivityWPerMK} W/(m·K)`,
    "Apparent density": `${powder.apparentDensityGPerCm3} g/cm³`,
    "Flow": `${powder.flowSecondsPer50g} s/50g`,
    "Green density": `${powder.greenDensityGPerCm3} g/cm³`,
    "Green strength": `${powder.greenStrengthMPa} MPa`,
    "Springback": `${powder.springbackPercent}%`,
    "Heat-treated dimensional change": `${powder.heatTreatedDimensionChangePercent}%`,
    "Total dimensional change": `${powder.totalDimensionChangePercent}%`,
    "B @ 4000 A/m": `${magnetic.bAt4000AmT} T`,
    "B@10kA/m": `${magnetic.bAt10000AmT} T`,
    "Hc": `${magnetic.coercivityAm} A/m`,
    "μmax": String(magnetic.maximumRelativePermeability),
    "Heat treatment atmosphere": record.heatTreatmentAtmosphere,
    "Heat treatment temperature": `${record.heatTreatmentTemperatureC}°C`,
    "Die temperature": record.dieTemperature,
    "Particle size": record.particleSizeClass,
    "Core-loss standard": record.coreLossMeasurement.standard,
    "Core-loss sample geometry": record.coreLossMeasurement.sampleGeometry,
    "Source pages": record.sourcePages.join(", "),
  };
  if (record.coreLossAt1T15x15mmAt1kHz !== undefined) {
    specifications["Core loss 1T/1kHz (15×15 mm cross-section)"] = `${record.coreLossAt1T15x15mmAt1kHz} W/kg`;
  }

  if (record.compactionPressureMPa !== undefined) {
    specifications["Compaction pressure"] = `${record.compactionPressureMPa} MPa`;
  }
  if (mechanical.tensileStrengthMPa !== undefined && mechanical.tensileYieldStrengthMPa !== undefined) {
    specifications["Tensile strength/yield strength"] = `${mechanical.tensileStrengthMPa}/${mechanical.tensileYieldStrengthMPa} MPa`;
  }
  if (mechanical.compressiveStrengthMPa !== undefined && mechanical.compressiveYieldStrengthMPa !== undefined) {
    specifications["Compressive strength/yield"] = `${mechanical.compressiveStrengthMPa}/${mechanical.compressiveYieldStrengthMPa} MPa`;
  }
  if (mechanical.compressiveUpperYieldStrengthMPa !== undefined) {
    specifications["Compressive upper yield/strength"] = `${mechanical.compressiveUpperYieldStrengthMPa} MPa`;
  }
  if (physical.resistivityMicroOhmM !== undefined) {
    specifications["Resistivity"] = `${physical.resistivityMicroOhmM} μΩm`;
  }
  record.coreLossAt1T.forEach(({ frequencyHz, wattsPerKg }) => {
    const frequency = frequencyHz >= 1000 ? `${frequencyHz / 1000}kHz` : `${frequencyHz}Hz`;
    specifications[`Core loss 1T/${frequency}`] = `${wattsPerKg} W/kg`;
  });
  record.coreLossAt01T?.forEach(({ frequencyHz, wattsPerKg }) => {
    specifications[`Core loss 0.1T/${frequencyHz / 1000}kHz`] = `${wattsPerKg} W/kg`;
  });
  record.coreLossAt05T?.forEach(({ frequencyHz, wattsPerKg }) => {
    specifications[`Core loss 0.5T/${frequencyHz}Hz`] = `${wattsPerKg} W/kg`;
  });
  return specifications;
};

const scorePropertiesFromDatasheet = (record: SomaloyDatasheetRecord): Partial<Record<ScorePropertyKey, number>> => {
  const loss100Hz = lossAt(record, 100);
  const loss400Hz = lossAt(record, 400);
  const loss1kHz = lossAt(record, 1000);
  const lossHigh10k = record.coreLossAt01T?.find((row) => row.frequencyHz === 10000)?.wattsPerKg;
  const lossHigh20k = record.coreLossAt01T?.find((row) => row.frequencyHz === 20000)?.wattsPerKg;
  const lossHigh30k = record.coreLossAt01T?.find((row) => row.frequencyHz === 30000)?.wattsPerKg;
  const lossLow50 = record.coreLossAt05T?.find((row) => row.frequencyHz === 50)?.wattsPerKg;
  const lossLow60 = record.coreLossAt05T?.find((row) => row.frequencyHz === 60)?.wattsPerKg;

  const scores: Partial<Record<ScorePropertyKey, number>> = {
    permeability: scoreHigherIsBetter(record.magnetic.maximumRelativePermeability, 210, 950),
    coreLossLow: loss100Hz === undefined ? undefined : scoreLowerIsBetter(loss100Hz, 6.5, 14),
    coreLoss400: loss400Hz === undefined ? undefined : scoreLowerIsBetter(loss400Hz, 29, 54),
    coreLossHigh: loss1kHz === undefined ? undefined : scoreLowerIsBetter(loss1kHz, 84, 156),
    coreLossHigh10k: lossHigh10k === undefined ? undefined : scoreLowerIsBetter(lossHigh10k, 18, 344),
    coreLossHigh20k: lossHigh20k === undefined ? undefined : scoreLowerIsBetter(lossHigh20k, 36, 500),
    coreLossHigh30k: lossHigh30k === undefined ? undefined : scoreLowerIsBetter(lossHigh30k, 79, 583),
    coreLossLow50: lossLow50 === undefined ? undefined : scoreLowerIsBetter(lossLow50, 0.9, 2.2),
    coreLossLow60: lossLow60 === undefined ? undefined : scoreLowerIsBetter(lossLow60, 1.1, 2.7),
    saturationInduction: scoreHigherIsBetter(record.magnetic.bAt10000AmT, 1.33, 1.63),
    resistivity: record.materialNameForDrawing.includes("7P")
      ? 100
      : record.physical.resistivityMicroOhmM === undefined
        ? undefined
        : scoreHigherIsBetter(record.physical.resistivityMicroOhmM, 70, 20000),
    transverseRuptureStrength: scoreHigherIsBetter(
      record.mechanical.transverseRuptureStrengthAmbientMPa ?? record.mechanical.transverseRuptureStrengthAt150CMPa,
      33,
      140,
    ),
  };

  return Object.fromEntries(Object.entries(scores).filter(([, value]) => value !== undefined)) as Partial<Record<ScorePropertyKey, number>>;
};

const densityVariantRecords = Object.entries(somaloyVariantBaseIds).flatMap(([id, baseId]) => {
  const base = materialRecords.find((material) => material.id === baseId);
  return base ? [{ ...base, id }] : [];
});

const sinteredNames: Record<string, string> = {
  "asc100-iron": "ASC100.29 + 0.6% Kenolube",
  "pasc-phosphorus": "ASC100.29 + 0.45% P + 0.6% Kenolube",
  "asc100-08p": "ASC100.29 + 0.8% P + 0.6% Kenolube",
  "abc-phosphorus": "ABC100.30 + 0.45% P + 0.6% Kenolube",
};

const sinteredMaterials: Material[] = sinteredIronVariants.map((variant) => {
  const baseId = variant.familyId === "asc100-08p" ? "pasc-phosphorus" : variant.familyId;
  const base = materialRecords.find((material) => material.id === baseId)!;
  const id = variant.geometry === "simple" && variant.atmosphere === "H2"
    ? variant.familyId
    : `${variant.familyId}-${variant.geometry}-${variant.atmosphere.toLowerCase()}`;
  const sintering = variant.atmosphere === "DA" ? "1120 °C, 30 min in synthetic DA" : "1150 °C, 40 min in pure H₂";
  return {
    ...base,
    id,
    name: variant.familyId === "asc100-iron" ? "ASC 100.29" : sinteredNames[variant.familyId],
    category: variant.familyId === "pasc-phosphorus" || variant.familyId === "asc100-08p"
      ? "Uncoated, Phosphorus iron (PASC)"
      : base.category,
    description: `${sinteredNames[variant.familyId]}, sintered in ${variant.atmosphere === "H2" ? "H₂" : "DA"} at ${variant.density} g/cm³.`,
    benefits: [],
    alloyComposition: sinteredNames[variant.familyId],
    process: [`Compaction at ${variant.pressure} MPa`, `Sintering: ${sintering}`],
    typicalDensity: `${variant.density} g/cm³`,
    sinteredIron: variant,
    scoreProperties: {
      permeability: clampScore(variant.permeability / 950 * 100),
      saturationInduction: clampScore(variant.bmax / 1.63 * 100),
    },
    specifications: {
      "Density": `${variant.density} g/cm³`,
      ...(variant.designation ? { "MPIF designation code": variant.designation } : {}),
      "Bmax@1200 A/m": `${variant.bmax.toFixed(2)} T`,
      "Br": `${variant.br.toFixed(2)} T`,
      "Hc": `${variant.hc} A/m`,
      "μmax": String(variant.permeability),
      "Sintering": sintering,
      "Compaction pressure": `${variant.pressure} MPa`,
    },
  };
});

const somaloyCardDescriptions: Record<string, string> = {
  "Somaloy 700HR 3P": "High permeability and mechanical strength with improved electrical resistivity.",
  "Somaloy 700 3P": "High permeability, mechanical strength, and induction for demanding magnetic components.",
  "Somaloy 1000 3P": "Maximum induction and permeability with outstanding mechanical strength.",
  "Somaloy 700HR 1P": "Baseline magnetics and strength; high resistivity, balanced induction and permeability.",
  "Somaloy 700 1P": "Baseline magnetics and strength with good induction and permeability.",
  "Somaloy 130i 1P": "Baseline magnetics and strength; high resistivity cuts high-frequency eddy-current loss.",
  "Somaloy 500 1P": "Baseline magnetics and strength for a wide range of SMC applications.",
  "Somaloy 110i 1P": "Baseline magnetics and strength; fine, high-resistivity powder for high frequencies.",
  "Somaloy 700HR 5P": "Low hysteresis loss, medium strength and high induction.",
  "Somaloy 1000 5P": "Low hysteresis loss and medium strength with high induction and permeability.",
  "Somaloy 130i 5P": "Low core loss across a wide frequency range; medium strength and very high resistivity.",
  "Somaloy 110i 5P": "Fine particles; low high-frequency loss, medium strength, and very high resistivity.",
};

export const materials: Material[] = [
  ...materialRecords.filter((material) => !["asc100-iron", "pasc-phosphorus", "abc-phosphorus"].includes(material.id)),
  ...densityVariantRecords,
  ...sinteredMaterials,
]
  .map((material) => {
    const datasheet = somaloyDatasheets[material.id];
    if (!datasheet) return material;

    const gradeName = datasheet.materialNameForDrawing.replace(/\s+\([^)]*\)$/, "").replace(/ Tall parts$/, "");
    const scoreProperties = scorePropertiesFromDatasheet(datasheet);
    const specifications = specificationsFromDatasheet(datasheet);
    const portfolioCoreLossAt1T100Hz = somaloyPortfolioCoreLossAt1T100Hz[material.id];
    const loss100Hz = lossAt(datasheet, 100);
    const loss400Hz = lossAt(datasheet, 400);
    const loss1kHz = lossAt(datasheet, 1000);
    const trs = datasheet.mechanical.transverseRuptureStrengthAmbientMPa
      ?? datasheet.mechanical.transverseRuptureStrengthAt150CMPa;
    const summaryFacts = [
      { score: scoreProperties.permeability, text: `μmax ${datasheet.magnetic.maximumRelativePermeability}` },
      { score: scoreProperties.coreLossLow, text: loss100Hz === undefined ? "" : `core loss @1T/100Hz ${loss100Hz} W/kg` },
      { score: scoreProperties.coreLoss400, text: loss400Hz === undefined ? "" : `core loss @1T/400Hz ${loss400Hz} W/kg` },
      { score: scoreProperties.coreLossHigh, text: loss1kHz === undefined ? "" : `core loss @1T/1kHz ${loss1kHz} W/kg` },
      { score: scoreProperties.saturationInduction, text: `B @10kA/m ${datasheet.magnetic.bAt10000AmT} T` },
      {
        score: scoreProperties.resistivity,
        text: datasheet.physical.resistivityMicroOhmM === undefined
          ? ""
          : `resistivity ${datasheet.physical.resistivityMicroOhmM} μΩm`,
      },
      {
        score: scoreProperties.transverseRuptureStrength,
        text: `TRS ${trs} MPa`,
      },
    ]
      .filter((fact) => fact.score !== undefined && fact.text.length > 0)
      .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
      .slice(0, 2)
      .map((fact) => fact.text);
    if (portfolioCoreLossAt1T100Hz !== undefined) {
      specifications["Portfolio core loss 1T/100Hz (page 4)"] = `${portfolioCoreLossAt1T100Hz} W/kg`;
    }
    return {
      ...material,
      name: `${gradeName} ${datasheet.densityGPerCm3.toFixed(2)} g/cm³`,
      description: gradeName.includes("7P")
        ? "Class leading losses, excellent processability, tunability and thermal properties."
        : somaloyCardDescriptions[gradeName]
          ?? `${gradeName} at ${datasheet.densityGPerCm3.toFixed(2)} g/cm³: ${summaryFacts.join("; ")}.`,
      benefits: [],
      applications: [],
      alloyComposition: "",
      properties: scoreProperties,
      scoreProperties,
      datasheet,
      specifications,
      typicalDensity: `${datasheet.densityGPerCm3.toFixed(2)} g/cm³`,
      particleSize: `${datasheet.particleSizeClass} particle class`,
      temperatureRange: `${datasheet.heatTreatmentAtmosphere}, ${datasheet.heatTreatmentTemperatureC}°C heat treatment`,
      process: [
        datasheet.compactionPressureMPa === undefined
          ? `Compaction to ${datasheet.densityGPerCm3.toFixed(2)} g/cm³; die temperature ${datasheet.dieTemperature}`
          : `Compaction at ${datasheet.compactionPressureMPa} MPa; die temperature ${datasheet.dieTemperature}`,
        `Heat treatment in ${datasheet.heatTreatmentAtmosphere} at ${datasheet.heatTreatmentTemperatureC}°C`,
      ],
    };
  });

export const selectSinteredIronVariant = (
  familyId: string,
  geometry: IronGeometry,
  atmosphere: SinteringAtmosphere = "H2",
): Material | undefined => materials.find((material) =>
  material.sinteredIron?.familyId === familyId
    && material.sinteredIron.geometry === geometry
    && material.sinteredIron.atmosphere === atmosphere,
);

export interface SomaloyMaterialFamily {
  id: string;
  name: string;
  variants: Material[];
}

export const selectGeometryVariant = (
  variants: Material[],
  geometryType: "simple" | "complex",
): Material => {
  if (variants.length <= 1) return variants[0];

  const is7P = variants.some((variant) => variant.category.includes("7P"));
  if (is7P && geometryType === "complex") {
    const tallParts = variants.find(
      (variant) => variant.datasheet?.variantLabel === "Tall parts"
        && variant.datasheet.densityGPerCm3 === 7.40,
    );
    if (tallParts) return tallParts;
  }

  return [...variants].sort((a, b) => {
    const densityA = a.datasheet?.densityGPerCm3 ?? 0;
    const densityB = b.datasheet?.densityGPerCm3 ?? 0;
    return geometryType === "simple"
      ? densityB - densityA
      : densityA - densityB;
  })[0];
};

export const getSomaloyFamilyName = (material: Material): string =>
  material.datasheet?.materialNameForDrawing.replace(/\s+\([^)]*\)$/, "").replace(/ Tall parts$/, "") ?? material.name;

export const somaloyMaterialFamilies: SomaloyMaterialFamily[] = (() => {
  const grouped = new Map<string, Material[]>();
  materials.filter((material) => material.brand === "Somaloy" && material.datasheet).forEach((material) => {
    const name = getSomaloyFamilyName(material);
    grouped.set(name, [...(grouped.get(name) ?? []), material]);
  });

  return Array.from(grouped, ([name, variants]) => ({
    id: variants[0].id,
    name,
    variants: variants.sort((a, b) => {
      const densityDifference = (b.datasheet?.densityGPerCm3 ?? 0) - (a.datasheet?.densityGPerCm3 ?? 0);
      return densityDifference || (a.datasheet?.variantLabel ? 1 : -1);
    }),
  }));
})();

export const recommendationGroupIncludesMaterial = (group: string[], material: Material): boolean => {
  if (group.includes(material.id)) return true;
  if (material.sinteredIron && group.includes(material.sinteredIron.familyId)) return true;

  const family = somaloyMaterialFamilies.find((candidate) =>
    candidate.variants.some((variant) => variant.id === material.id),
  );
  return Boolean(family?.variants.some((variant) => group.includes(variant.id)));
};

export const propertyLabels: Record<ScorePropertyKey, { label: string; description: string }> = {
  permeability: { label: "μmax", description: "Maximum relative permeability from datasheet" },
  coreLossLow: { label: "Core loss @1T/100Hz", description: "Measured core loss in W/kg; lower is better" },
  coreLoss400: { label: "Core loss @1T/400Hz", description: "Measured core loss in W/kg; lower is better" },
  coreLossLow50: { label: "Low-frequency loss @0.5T/50Hz", description: "Measured core loss in W/kg; lower is better" },
  coreLossLow60: { label: "Low-frequency loss @0.5T/60Hz", description: "Measured core loss in W/kg; lower is better" },
  coreLossHigh: { label: "Core loss @1T/1kHz", description: "Measured core loss in W/kg; lower is better" },
  coreLossHigh10k: { label: "High-frequency loss @0.1T/10kHz", description: "Measured core loss in W/kg; lower is better" },
  coreLossHigh20k: { label: "High-frequency loss @0.1T/20kHz", description: "Measured core loss in W/kg; lower is better" },
  coreLossHigh30k: { label: "High-frequency loss @0.1T/30kHz", description: "Measured core loss in W/kg; lower is better" },
  saturationInduction: { label: "B @10kA/m", description: "Magnetic induction at 10 kA/m" },
  resistivity: { label: "Resistivity", description: "Electrical resistivity in μΩm; higher is better" },
  transverseRuptureStrength: { label: "TRS", description: "Ambient transverse rupture strength in MPa" },
};

export const getPropertyInfo = (key: ScorePropertyKey, applicationId?: string | null) => {
  if (applicationId === "transformers" && key === "permeability") {
    return { label: "μin", description: "DC Bias performance improves with lower initial permeability." };
  }
  if (applicationId === "solenoids-actuators" && key === "saturationInduction") {
    return { label: "B @1200 A/m", description: "Magnetic induction at 1200 A/m; Somaloy values are interpolated from the finite-element magnetising curve" };
  }
  return propertyLabels[key];
};

// ============= Motor Designer application paths =============
// Curated shortlists: only these grades are shown for each application.
export interface MotorDesignerApplication {
  id: string;
  name: string;
  description: string;
  recommendedLabels: string[]; // ranked display names (1, 2, 3)
  recommendedMaterialIds: string[]; // material ids behind the labels (flattened, curated order)
  recommendedGroups: string[][]; // ids per recommendation rank: [rank1 ids, rank2 ids, rank3 ids]
  priorityProperties: ScorePropertyKey[]; // prefilled in Fine-tune Requirements
  priorityWeights?: Partial<Record<ScorePropertyKey, number>>;
}

const SOMALOY_7P_FAMILY = ["somaloy-700-7p-75"];

const FE_FEP_FAMILY = ["pasc-phosphorus", "asc100-08p", "asc100-iron"];

export const motorDesignerApplications: MotorDesignerApplication[] = [
  {
    id: "afm-traction",
    name: "Traction Motors",
    description:
      "Axial flux traction and propulsion motors for electric vehicles, maximum torque density and efficiency in compact, flat geometries.",
    recommendedLabels: ["Somaloy 700 7P 7.50 g/cm³", "Somaloy 130i 5P 7.44 g/cm³", "Somaloy 700HR 3P 7.52 g/cm³"],
    recommendedMaterialIds: [...SOMALOY_7P_FAMILY, "somaloy-130i-5p", "somaloy-700hr-3p"],
    recommendedGroups: [SOMALOY_7P_FAMILY, ["somaloy-130i-5p"], ["somaloy-700hr-3p"]],
    priorityProperties: ["coreLoss400", "saturationInduction", "permeability", "transverseRuptureStrength"],
    priorityWeights: { coreLoss400: 100, saturationInduction: 80, permeability: 70, transverseRuptureStrength: 55 },
  },
  {
    id: "light-mobility",
    name: "Light Mobility Motors (2-/3-wheelers)",
    description:
      "Traction motors for e-scooters, e-bikes, motorcycles and other light electric vehicles, compact, efficient and cost-aware designs.",
    recommendedLabels: ["Somaloy 700 7P 7.50 g/cm³", "Somaloy 130i 5P 7.44 g/cm³", "Somaloy 1000 3P 7.56 g/cm³"],
    recommendedMaterialIds: [...SOMALOY_7P_FAMILY, "somaloy-130i-5p", "somaloy-1000-3p"],
    recommendedGroups: [SOMALOY_7P_FAMILY, ["somaloy-130i-5p"], ["somaloy-1000-3p"]],
    priorityProperties: ["coreLoss400", "permeability", "saturationInduction", "transverseRuptureStrength"],
    priorityWeights: { coreLoss400: 100, permeability: 80, saturationInduction: 80, transverseRuptureStrength: 70 },
  },
  {
    id: "electric-pumps",
    name: "Electric Pumps",
    description:
      "Compact pump motors for automotive and industrial cooling, oil and water circulation, high efficiency at medium-to-high frequencies.",
    recommendedLabels: ["Somaloy 700 7P 7.50 g/cm³", "Somaloy 700 1P 7.45 g/cm³"],
    recommendedMaterialIds: [...SOMALOY_7P_FAMILY, "somaloy-700-1p"],
    recommendedGroups: [SOMALOY_7P_FAMILY, ["somaloy-700-1p"]],
    priorityProperties: ["coreLoss400", "permeability", "saturationInduction"],
    priorityWeights: { coreLoss400: 100, permeability: 85, saturationInduction: 70 },
  },
  {
    id: "compressors-fans-blowers",
    name: "Compressors, Fans & Blowers",
    description:
      "Motors for compressors, HVAC fans and blowers, low losses and cost-effective performance across a wide speed range.",
    recommendedLabels: ["Somaloy 700 7P 7.50 g/cm³", "Somaloy 700 1P 7.45 g/cm³", "Somaloy 700HR 3P 7.52 g/cm³"],
    recommendedMaterialIds: [...SOMALOY_7P_FAMILY, "somaloy-700-1p", "somaloy-700hr-3p"],
    recommendedGroups: [SOMALOY_7P_FAMILY, ["somaloy-700-1p"], ["somaloy-700hr-3p"]],
    priorityProperties: ["coreLossHigh", "coreLoss400", "saturationInduction"],
    priorityWeights: { coreLossHigh: 100, coreLoss400: 85, saturationInduction: 70 },
  },
  {
    id: "robotics-compact",
    name: "Robotics & Compact Motors",
    description:
      "High-precision servo and compact motors for robotics and automation, high torque density in very small envelopes.",
    recommendedLabels: ["Somaloy 700 7P 7.50 g/cm³", "Somaloy 700HR 5P 7.50 g/cm³", "Somaloy 1000 3P 7.56 g/cm³"],
    recommendedMaterialIds: [...SOMALOY_7P_FAMILY, "somaloy-700hr-5p", "somaloy-1000-3p"],
    recommendedGroups: [SOMALOY_7P_FAMILY, ["somaloy-700hr-5p"], ["somaloy-1000-3p"]],
    priorityProperties: ["coreLoss400", "permeability", "saturationInduction"],
    priorityWeights: { coreLoss400: 100, permeability: 100, saturationInduction: 80 },
  },
  {
    id: "drones",
    name: "Drones",
    description:
      "Lightweight, high-speed propulsion motors for drones and UAVs, maximum power-to-weight ratio at high frequencies.",
    recommendedLabels: ["Somaloy 700 7P 7.50 g/cm³", "Somaloy 700HR 5P 7.50 g/cm³", "Somaloy 1000 3P 7.56 g/cm³"],
    recommendedMaterialIds: [...SOMALOY_7P_FAMILY, "somaloy-700hr-5p", "somaloy-1000-3p"],
    recommendedGroups: [SOMALOY_7P_FAMILY, ["somaloy-700hr-5p"], ["somaloy-1000-3p"]],
    priorityProperties: ["coreLossHigh", "permeability", "saturationInduction", "transverseRuptureStrength"],
    priorityWeights: { coreLossHigh: 100, permeability: 85, saturationInduction: 70, transverseRuptureStrength: 60 },
  },
  {
    id: "transformers",
    name: "Passive Components",
    description:
      "High-frequency power transformers for converters and power supplies, very low core losses and high resistivity at elevated frequencies.",
    recommendedLabels: ["Somaloy 110i 5P 7.30 g/cm³", "Somaloy 110i 1P 7.26 g/cm³", "Somaloy 130i 5P 7.44 g/cm³"],
    recommendedMaterialIds: ["somaloy-110i-5p", "somaloy-110i-1p", "somaloy-130i-5p"],
    recommendedGroups: [["somaloy-110i-5p"], ["somaloy-110i-1p"], ["somaloy-130i-5p"]],
    priorityProperties: ["coreLossHigh20k", "coreLossLow50", "permeability", "saturationInduction"],
    priorityWeights: { coreLossHigh20k: 100, coreLossLow50: 70, permeability: 10, saturationInduction: 80 },
  },
  {
    id: "solenoids-actuators",
    name: "Solenoids & Actuators",
    description:
      "DC and low-frequency solenoids and actuators, high saturation induction and permeability at competitive cost.",
    recommendedLabels: ["ASC100.29 + 0.45% P", "ASC100.29 + 0.8% P", "ASC100.29", "Somaloy 500 1P 7.37 g/cm³"],
    recommendedMaterialIds: [...FE_FEP_FAMILY, "somaloy-500-1p"],
    recommendedGroups: [...FE_FEP_FAMILY.map((id) => [id]), ["somaloy-500-1p"]],
    priorityProperties: ["permeability", "saturationInduction"],
    priorityWeights: { permeability: 100, saturationInduction: 85 },
  },
];

const recommendedApplicationNamesFor = (material: Material): string[] => Array.from(new Set([
  ...applications
    .filter((application) => application.recommendedMaterials.some((id) =>
      recommendationGroupIncludesMaterial([id], material),
    ))
    .map((application) => application.name),
  ...motorDesignerApplications
    .filter((application) => application.recommendedGroups.some((group) =>
      recommendationGroupIncludesMaterial(group, material),
    ))
    .map((application) => application.name),
]));

const threePApplications = Array.from(new Set(
  somaloyMaterialFamilies
    .filter((family) => family.name.endsWith(" 3P"))
    .flatMap((family) => recommendedApplicationNamesFor(family.variants[0])),
));

const applicationListChanges: Record<string, { remove?: string[]; add?: string[] }> = {
  "Somaloy 700HR 5P": { remove: ["Solar Inverters & Renewables", "Inductors & Transformers"] },
  "Somaloy 1000 5P": { remove: ["Solar Inverters & Renewables"], add: ["Robotics & Compact Motors"] },
  "Somaloy 130i 5P": { remove: ["DC/DC Converters & On-Board Chargers", "Solar Inverters & Renewables", "Inductors & Transformers"] },
  "Somaloy 1000 3P": { remove: ["Traction Motors"] },
  "Somaloy 130i 1P": { remove: ["DC/DC Converters & On-Board Chargers", "Sensors & Solenoids"], add: ["Traction Motors", "Passive Components"] },
  "Somaloy 110i 1P": { remove: ["DC/DC Converters & On-Board Chargers"], add: ["Solar Inverters & Renewables", "Inductors & Transformers"] },
};

materials.forEach((material) => {
  if (material.applications.length === 0) {
    const familyName = material.datasheet ? getSomaloyFamilyName(material) : "";
    const changes = applicationListChanges[familyName];
    const names = [
      ...recommendedApplicationNamesFor(material),
      ...(familyName.endsWith(" 3P") ? threePApplications : []),
      ...(changes?.add ?? []),
    ];
    material.applications = Array.from(new Set(names)).filter((name) => !changes?.remove?.includes(name));
  }
});
