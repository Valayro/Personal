/**
 * DIN 18134:2012-04 - Plattendruckversuch (Plate Load Test)
 * Loading stages as a function of the loading plate diameter
 * Table A.1 from the standard
 */

export interface LoadingStage {
  stage: number;
  load_kN: number;
  normalStress_MNm2: number;
}

export interface PlateNormData {
  diameter_mm: number;
  stages: LoadingStage[];
  maxStress_MNm2: number;
  area_m2: number;
}

// Table A.1 - Loading stages as a function of the loading plate diameter
const PLATE_300: LoadingStage[] = [
  { stage: 1, load_kN: 0.71, normalStress_MNm2: 0.01 },
  { stage: 2, load_kN: 5.65, normalStress_MNm2: 0.08 },
  { stage: 3, load_kN: 11.31, normalStress_MNm2: 0.16 },
  { stage: 4, load_kN: 16.96, normalStress_MNm2: 0.24 },
  { stage: 5, load_kN: 22.62, normalStress_MNm2: 0.32 },
  { stage: 6, load_kN: 28.27, normalStress_MNm2: 0.40 },
  { stage: 7, load_kN: 31.81, normalStress_MNm2: 0.45 },
  { stage: 8, load_kN: 35.34, normalStress_MNm2: 0.50 },
];

const PLATE_600: LoadingStage[] = [
  { stage: 1, load_kN: 0.28, normalStress_MNm2: 0.001 },
  { stage: 2, load_kN: 5.65, normalStress_MNm2: 0.02 },
  { stage: 3, load_kN: 11.31, normalStress_MNm2: 0.04 },
  { stage: 4, load_kN: 22.62, normalStress_MNm2: 0.08 },
  { stage: 5, load_kN: 33.93, normalStress_MNm2: 0.12 },
  { stage: 6, load_kN: 45.24, normalStress_MNm2: 0.16 },
  { stage: 7, load_kN: 56.55, normalStress_MNm2: 0.20 },
  { stage: 8, load_kN: 70.69, normalStress_MNm2: 0.25 },
];

const PLATE_762: LoadingStage[] = [
  { stage: 1, load_kN: 0.46, normalStress_MNm2: 0.001 },
  { stage: 2, load_kN: 4.56, normalStress_MNm2: 0.01 },
  { stage: 3, load_kN: 9.12, normalStress_MNm2: 0.02 },
  { stage: 4, load_kN: 18.24, normalStress_MNm2: 0.04 },
  { stage: 5, load_kN: 36.48, normalStress_MNm2: 0.08 },
  { stage: 6, load_kN: 54.72, normalStress_MNm2: 0.12 },
  { stage: 7, load_kN: 72.96, normalStress_MNm2: 0.16 },
  { stage: 8, load_kN: 91.21, normalStress_MNm2: 0.20 },
];

export const PLATE_DATA: Record<number, PlateNormData> = {
  300: {
    diameter_mm: 300,
    stages: PLATE_300,
    maxStress_MNm2: 0.50,
    area_m2: Math.PI * Math.pow(0.15, 2),
  },
  600: {
    diameter_mm: 600,
    stages: PLATE_600,
    maxStress_MNm2: 0.25,
    area_m2: Math.PI * Math.pow(0.30, 2),
  },
  762: {
    diameter_mm: 762,
    stages: PLATE_762,
    maxStress_MNm2: 0.20,
    area_m2: Math.PI * Math.pow(0.381, 2),
  },
};

/**
 * Unloading stages per DIN 18134: load released in stages 6, 4, 2, 1
 */
export const UNLOADING_STAGE_ORDER = [6, 4, 2, 1];

/**
 * Validate that a stress value is within the allowable range for the plate
 */
export function isStressAllowable(
  plateDiameter: number,
  stress_MNm2: number
): boolean {
  const plate = PLATE_DATA[plateDiameter];
  if (!plate) return false;
  return stress_MNm2 >= 0 && stress_MNm2 <= plate.maxStress_MNm2;
}

/**
 * Get the nearest loading stage for a given stress
 */
export function getNearestStage(
  plateDiameter: number,
  stress_MNm2: number
): LoadingStage | null {
  const plate = PLATE_DATA[plateDiameter];
  if (!plate) return null;

  let nearest = plate.stages[0];
  let minDiff = Math.abs(stress_MNm2 - nearest.normalStress_MNm2);

  for (const stage of plate.stages) {
    const diff = Math.abs(stress_MNm2 - stage.normalStress_MNm2);
    if (diff < minDiff) {
      minDiff = diff;
      nearest = stage;
    }
  }

  return nearest;
}

/**
 * Get all available plate diameters
 */
export function getAvailableDiameters(): number[] {
  return Object.keys(PLATE_DATA).map(Number);
}
