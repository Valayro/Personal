import { MeasurementPoint, CalculationResult } from './utils/calculations';

export interface FormData {
  plateDiameter: number;
  armRatio: '1:1' | '2:1';
  firstLoading: MeasurementPoint[];
  unloading: MeasurementPoint[];
  secondLoading: MeasurementPoint[];
}

export interface AppState {
  formData: FormData;
  result: CalculationResult | null;
  showResults: boolean;
}
