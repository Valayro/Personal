/**
 * Calculation logic for static plate load test evaluation
 * Based on DIN 18134:2012-04
 *
 * Key formulas:
 * - Normal stress σ₀ = F / A  (where F = load, A = plate area)
 * - Deformation modulus Ev = 1.5 * r * Δσ / Δs
 *   (r = plate radius, Δσ = stress increment, Δs = settlement increment)
 * - Ev1 from first loading, Ev2 from second loading
 * - Ratio Ev2/Ev1 is a key quality indicator
 */

import { PLATE_DATA } from './dinNorms';

export interface MeasurementPoint {
  settlement_mm: number; // Setzung in mm
  stress_MNm2: number;   // Normalspannung in MN/m²
}

export interface TestData {
  plateDiameter: number;       // mm
  armRatio: '1:1' | '2:1';    // Armverhältnis
  firstLoading: MeasurementPoint[];
  unloading: MeasurementPoint[];
  secondLoading: MeasurementPoint[];
}

export interface CalculationResult {
  Ev1: number;          // Verformungsmodul Erstbelastung (MN/m²)
  Ev2: number;          // Verformungsmodul Zweitbelastung (MN/m²)
  ratio_Ev2_Ev1: number; // Ev2/Ev1 Verhältnis
  maxSettlement1: number; // Max Setzung Erstbelastung (mm)
  maxSettlement2: number; // Max Setzung Zweitbelastung (mm)
  maxStress1: number;     // Max Spannung Erstbelastung (MN/m²)
  maxStress2: number;     // Max Spannung Zweitbelastung (MN/m²)
  correctedStress1: MeasurementPoint[]; // Corrected for arm ratio
  correctedStress2: MeasurementPoint[]; // Corrected for arm ratio
  correctedUnloading: MeasurementPoint[];
  qualityClass: string;
}

/**
 * Arm ratio correction factor.
 * With a 2:1 lever arm ratio, the measured settlement reading
 * must be divided by 2 to get the actual settlement.
 */
export function getArmCorrectionFactor(armRatio: '1:1' | '2:1'): number {
  return armRatio === '2:1' ? 2.0 : 1.0;
}

/**
 * Apply arm ratio correction to measurement points.
 * For arm ratio 2:1, the dial gauge reading is twice the actual settlement.
 */
export function applyArmCorrection(
  points: MeasurementPoint[],
  armRatio: '1:1' | '2:1'
): MeasurementPoint[] {
  const factor = getArmCorrectionFactor(armRatio);
  return points.map((p) => ({
    settlement_mm: p.settlement_mm / factor,
    stress_MNm2: p.stress_MNm2,
  }));
}

/**
 * Calculate the deformation modulus Ev (MN/m²) using the formula:
 * Ev = 1.5 * r * Δσ / Δs
 *
 * where:
 *   r = plate radius in m
 *   Δσ = stress range (MN/m²) - typically 0.3 * σ_max to 0.7 * σ_max
 *   Δs = corresponding settlement range in m
 */
export function calculateEv(
  plateRadius_m: number,
  points: MeasurementPoint[]
): number {
  if (points.length < 2) return 0;

  const sortedByStress = [...points].sort(
    (a, b) => a.stress_MNm2 - b.stress_MNm2
  );

  const maxStress = sortedByStress[sortedByStress.length - 1].stress_MNm2;
  const minStress = sortedByStress[0].stress_MNm2;

  // Use the range between ~30% and ~70% of max stress for linear fit
  const lowerBound = minStress + 0.3 * (maxStress - minStress);
  const upperBound = minStress + 0.7 * (maxStress - minStress);

  const inRange = sortedByStress.filter(
    (p) => p.stress_MNm2 >= lowerBound && p.stress_MNm2 <= upperBound
  );

  // If not enough points in range, use first and last
  let deltaStress: number;
  let deltaSettlement: number;

  if (inRange.length >= 2) {
    deltaStress =
      inRange[inRange.length - 1].stress_MNm2 - inRange[0].stress_MNm2;
    deltaSettlement =
      Math.abs(
        inRange[inRange.length - 1].settlement_mm - inRange[0].settlement_mm
      ) / 1000; // convert mm to m
  } else {
    deltaStress =
      sortedByStress[sortedByStress.length - 1].stress_MNm2 -
      sortedByStress[0].stress_MNm2;
    deltaSettlement =
      Math.abs(
        sortedByStress[sortedByStress.length - 1].settlement_mm -
          sortedByStress[0].settlement_mm
      ) / 1000;
  }

  if (deltaSettlement === 0) return 0;

  return 1.5 * plateRadius_m * (deltaStress / deltaSettlement);
}

/**
 * Determine quality class based on Ev2/Ev1 ratio
 * Common thresholds used in German road construction:
 */
export function getQualityClass(ratio: number): string {
  if (ratio <= 2.2) return 'Sehr gut (Ev2/Ev1 ≤ 2,2)';
  if (ratio <= 2.5) return 'Gut (Ev2/Ev1 ≤ 2,5)';
  if (ratio <= 3.5) return 'Ausreichend (Ev2/Ev1 ≤ 3,5)';
  return 'Ungenügend (Ev2/Ev1 > 3,5)';
}

/**
 * Calculate normal stress from load and plate diameter
 * σ₀ = F / A = F / (π * r²)
 */
export function calculateStressFromLoad(
  load_kN: number,
  plateDiameter_mm: number
): number {
  const radius_m = plateDiameter_mm / 2000;
  const area_m2 = Math.PI * Math.pow(radius_m, 2);
  return load_kN / (area_m2 * 1000); // Convert to MN/m²
}

/**
 * Main calculation function
 */
export function evaluateTest(data: TestData): CalculationResult {
  const plate = PLATE_DATA[data.plateDiameter];
  const plateRadius_m = data.plateDiameter / 2000;

  // Apply arm ratio correction
  const correctedStress1 = applyArmCorrection(
    data.firstLoading,
    data.armRatio
  );
  const correctedStress2 = applyArmCorrection(
    data.secondLoading,
    data.armRatio
  );
  const correctedUnloading = applyArmCorrection(
    data.unloading,
    data.armRatio
  );

  // Calculate Ev1 and Ev2
  const Ev1 = calculateEv(plateRadius_m, correctedStress1);
  const Ev2 = calculateEv(plateRadius_m, correctedStress2);

  const ratio = Ev1 > 0 ? Ev2 / Ev1 : 0;

  const maxSettlement1 =
    correctedStress1.length > 0
      ? Math.max(...correctedStress1.map((p) => p.settlement_mm))
      : 0;
  const maxSettlement2 =
    correctedStress2.length > 0
      ? Math.max(...correctedStress2.map((p) => p.settlement_mm))
      : 0;
  const maxStress1 =
    correctedStress1.length > 0
      ? Math.max(...correctedStress1.map((p) => p.stress_MNm2))
      : 0;
  const maxStress2 =
    correctedStress2.length > 0
      ? Math.max(...correctedStress2.map((p) => p.stress_MNm2))
      : 0;

  return {
    Ev1,
    Ev2,
    ratio_Ev2_Ev1: ratio,
    maxSettlement1,
    maxSettlement2,
    maxStress1,
    maxStress2,
    correctedStress1,
    correctedStress2,
    correctedUnloading,
    qualityClass: getQualityClass(ratio),
  };
}

/**
 * Compare results for two arm ratios with the same raw data
 */
export function compareArmRatios(
  rawPoints: MeasurementPoint[],
  plateDiameter: number
): { ratio11: number; ratio21: number } {
  const plateRadius_m = plateDiameter / 2000;

  const corrected11 = applyArmCorrection(rawPoints, '1:1');
  const corrected21 = applyArmCorrection(rawPoints, '2:1');

  return {
    ratio11: calculateEv(plateRadius_m, corrected11),
    ratio21: calculateEv(plateRadius_m, corrected21),
  };
}
