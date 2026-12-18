export type SinteringAtmosphere = "DA" | "H2";
export type IronGeometry = "simple" | "complex";

export interface SinteredIronVariant {
  familyId: string;
  geometry: IronGeometry;
  atmosphere: SinteringAtmosphere;
  density: number;
  pressure: number;
  bmax: number;
  br: number;
  hc: number;
  permeability: number;
  designation?: string;
}

// Höganäs, Soft Magnetic Materials for DC-applications (2010), pages 2–3.
export const sinteredIronVariants: SinteredIronVariant[] = [
  { familyId: "asc100-iron", geometry: "complex", atmosphere: "DA", density: 6.7, pressure: 392, bmax: 1.01, br: 0.84, hc: 155, permeability: 2100, designation: "FF-0000-20U" },
  { familyId: "asc100-iron", geometry: "complex", atmosphere: "H2", density: 6.7, pressure: 392, bmax: 1.03, br: 0.91, hc: 130, permeability: 2600, designation: "FF-0000-20U" },
  { familyId: "asc100-iron", geometry: "simple", atmosphere: "DA", density: 7.3, pressure: 785, bmax: 1.32, br: 1.17, hc: 135, permeability: 3300, designation: "FF-0000-20X" },
  { familyId: "asc100-iron", geometry: "simple", atmosphere: "H2", density: 7.3, pressure: 785, bmax: 1.32, br: 1.20, hc: 120, permeability: 3800, designation: "FF-0000-20X" },
  { familyId: "pasc-phosphorus", geometry: "complex", atmosphere: "DA", density: 6.7, pressure: 392, bmax: 1.07, br: 0.91, hc: 130, permeability: 2700, designation: "FY-4500-20V" },
  { familyId: "pasc-phosphorus", geometry: "complex", atmosphere: "H2", density: 6.7, pressure: 392, bmax: 1.11, br: 0.98, hc: 110, permeability: 3500, designation: "FY-4500-20V" },
  { familyId: "pasc-phosphorus", geometry: "simple", atmosphere: "DA", density: 7.3, pressure: 785, bmax: 1.33, br: 1.15, hc: 125, permeability: 3400, designation: "FY-4500-17Y" },
  { familyId: "pasc-phosphorus", geometry: "simple", atmosphere: "H2", density: 7.3, pressure: 785, bmax: 1.36, br: 1.24, hc: 105, permeability: 4700, designation: "FY-4500-17Y" },
  { familyId: "asc100-08p", geometry: "complex", atmosphere: "DA", density: 6.7, pressure: 392, bmax: 1.09, br: 0.94, hc: 115, permeability: 3100, designation: "FY-8000-17V" },
  { familyId: "asc100-08p", geometry: "complex", atmosphere: "H2", density: 6.8, pressure: 392, bmax: 1.15, br: 1.02, hc: 100, permeability: 4200, designation: "FY-8000-17V" },
  { familyId: "asc100-08p", geometry: "simple", atmosphere: "DA", density: 7.3, pressure: 785, bmax: 1.36, br: 1.21, hc: 105, permeability: 4200, designation: "FY-8000-15Y" },
  { familyId: "asc100-08p", geometry: "simple", atmosphere: "H2", density: 7.3, pressure: 785, bmax: 1.38, br: 1.27, hc: 95, permeability: 5600, designation: "FY-8000-15Y" },
  { familyId: "abc-phosphorus", geometry: "complex", atmosphere: "H2", density: 6.7, pressure: 392, bmax: 1.11, br: 0.98, hc: 95, permeability: 4000 },
  { familyId: "abc-phosphorus", geometry: "simple", atmosphere: "H2", density: 7.3, pressure: 785, bmax: 1.36, br: 1.24, hc: 90, permeability: 5300 },
];
