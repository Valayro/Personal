import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { CalculationResult } from '../utils/calculations';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface PressureChartProps {
  result: CalculationResult;
}

const PressureChart: React.FC<PressureChartProps> = ({ result }) => {
  const data = {
    datasets: [
      {
        label: 'Erstbelastung',
        data: result.correctedStress1.map((p) => ({
          x: p.stress_MNm2,
          y: p.settlement_mm,
        })),
        borderColor: '#3498db',
        backgroundColor: 'rgba(52, 152, 219, 0.1)',
        pointBackgroundColor: '#3498db',
        pointBorderColor: '#fff',
        pointRadius: 5,
        pointHoverRadius: 7,
        tension: 0.3,
        fill: false,
        borderWidth: 2,
      },
      {
        label: 'Entlastung',
        data: result.correctedUnloading.map((p) => ({
          x: p.stress_MNm2,
          y: p.settlement_mm,
        })),
        borderColor: '#f39c12',
        backgroundColor: 'rgba(243, 156, 18, 0.1)',
        pointBackgroundColor: '#f39c12',
        pointBorderColor: '#fff',
        pointRadius: 5,
        pointHoverRadius: 7,
        tension: 0.3,
        fill: false,
        borderWidth: 2,
        borderDash: [5, 5],
      },
      {
        label: 'Zweitbelastung',
        data: result.correctedStress2.map((p) => ({
          x: p.stress_MNm2,
          y: p.settlement_mm,
        })),
        borderColor: '#2ecc71',
        backgroundColor: 'rgba(46, 204, 113, 0.1)',
        pointBackgroundColor: '#2ecc71',
        pointBorderColor: '#fff',
        pointRadius: 5,
        pointHoverRadius: 7,
        tension: 0.3,
        fill: false,
        borderWidth: 2,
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
        text: 'Setzung-Druck-Diagramm',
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
        callbacks: {
          label: (ctx: any) =>
            `${ctx.dataset.label}: σ = ${ctx.parsed.x.toFixed(4)} MN/m², s = ${ctx.parsed.y.toFixed(3)} mm`,
        },
      },
    },
    scales: {
      x: {
        type: 'linear' as const,
        title: {
          display: true,
          text: 'Normalspannung σ₀ (MN/m²)',
          color: '#c4c4c4',
          font: { size: 13 },
        },
        grid: { color: 'rgba(42, 42, 74, 0.5)' },
        ticks: { color: '#888' },
      },
      y: {
        reverse: true,
        title: {
          display: true,
          text: 'Setzung s (mm)',
          color: '#c4c4c4',
          font: { size: 13 },
        },
        grid: { color: 'rgba(42, 42, 74, 0.5)' },
        ticks: { color: '#888' },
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
        height: '450px',
      }}
    >
      <Line data={data} options={options} />
    </div>
  );
};

export default PressureChart;
