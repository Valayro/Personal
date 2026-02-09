import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { CalculationResult, evaluateTest, MeasurementPoint } from '../utils/calculations';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface ComparisonChartProps {
  result: CalculationResult;
  plateDiameter: number;
  firstLoading: MeasurementPoint[];
  unloading: MeasurementPoint[];
  secondLoading: MeasurementPoint[];
}

const ComparisonChart: React.FC<ComparisonChartProps> = ({
  result,
  plateDiameter,
  firstLoading,
  unloading,
  secondLoading,
}) => {
  // Calculate results for the other arm ratio for comparison
  const result21 = evaluateTest({
    plateDiameter,
    armRatio: '2:1',
    firstLoading,
    unloading,
    secondLoading,
  });

  const result11 = evaluateTest({
    plateDiameter,
    armRatio: '1:1',
    firstLoading,
    unloading,
    secondLoading,
  });

  const data = {
    labels: ['Ev1 (MN/m²)', 'Ev2 (MN/m²)', 'Ev2/Ev1'],
    datasets: [
      {
        label: 'Armverhältnis 1:1',
        data: [result11.Ev1, result11.Ev2, result11.ratio_Ev2_Ev1],
        backgroundColor: 'rgba(52, 152, 219, 0.7)',
        borderColor: '#3498db',
        borderWidth: 2,
        borderRadius: 6,
      },
      {
        label: 'Armverhältnis 2:1',
        data: [result21.Ev1, result21.Ev2, result21.ratio_Ev2_Ev1],
        backgroundColor: 'rgba(233, 69, 96, 0.7)',
        borderColor: '#e94560',
        borderWidth: 2,
        borderRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#c4c4c4',
          font: { size: 12 },
          padding: 16,
          usePointStyle: true,
        },
      },
      title: {
        display: true,
        text: 'Vergleich der Armverhältnisse (1:1 vs. 2:1)',
        color: '#eaeaea',
        font: { size: 16, weight: 'bold' as const },
        padding: { bottom: 20 },
      },
      tooltip: {
        backgroundColor: '#16213e',
        borderColor: '#2a2a4a',
        borderWidth: 1,
        titleColor: '#eaeaea',
        bodyColor: '#c4c4c4',
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(42, 42, 74, 0.5)' },
        ticks: { color: '#c4c4c4', font: { size: 12 } },
      },
      y: {
        grid: { color: 'rgba(42, 42, 74, 0.5)' },
        ticks: { color: '#888' },
        title: {
          display: true,
          text: 'Wert',
          color: '#c4c4c4',
          font: { size: 13 },
        },
      },
    },
  };

  return (
    <div
      style={{
        background: '#16213e',
        padding: '24px',
        borderRadius: '12px',
        border: '1px solid #2a2a4a',
        height: '400px',
      }}
    >
      <Bar data={data} options={options} />
    </div>
  );
};

export default ComparisonChart;
