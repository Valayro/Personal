import React from 'react';
import { CalculationResult, MeasurementPoint } from '../utils/calculations';

interface ResultTableProps {
  result: CalculationResult;
  plateDiameter: number;
  armRatio: '1:1' | '2:1';
}

const COLORS = {
  card: '#16213e',
  border: '#2a2a4a',
  text: '#c4c4c4',
  textBright: '#eaeaea',
  accent: '#0f3460',
  highlight: '#e94560',
  good: '#2ecc71',
  warn: '#f39c12',
  bad: '#e74c3c',
};

const ResultTable: React.FC<ResultTableProps> = ({ result, plateDiameter, armRatio }) => {
  const ratioColor =
    result.ratio_Ev2_Ev1 <= 2.5
      ? COLORS.good
      : result.ratio_Ev2_Ev1 <= 3.5
      ? COLORS.warn
      : COLORS.bad;

  const renderPhaseTable = (
    title: string,
    points: MeasurementPoint[],
    color: string
  ) => (
    <div style={{ marginBottom: '16px' }}>
      <h4 style={{ color, marginBottom: '8px', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '1px' }}>
        {title}
      </h4>
      <table style={tableStyle}>
        <thead>
          <tr>
            <th style={thStyle}>#</th>
            <th style={thStyle}>Setzung (mm)</th>
            <th style={thStyle}>Spannung (MN/m²)</th>
          </tr>
        </thead>
        <tbody>
          {points.map((p, i) => (
            <tr key={i}>
              <td style={tdStyle}>{i + 1}</td>
              <td style={tdStyle}>{p.settlement_mm.toFixed(3)}</td>
              <td style={tdStyle}>{p.stress_MNm2.toFixed(4)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div style={{ background: COLORS.card, padding: '24px', borderRadius: '12px', border: `1px solid ${COLORS.border}` }}>
      <h2 style={{ color: COLORS.textBright, marginBottom: '20px', fontSize: '18px' }}>
        Ergebnisse
      </h2>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '24px' }}>
        <div style={summaryCard}>
          <span style={summaryLabel}>Plattendurchmesser</span>
          <span style={summaryValue}>{plateDiameter} mm</span>
        </div>
        <div style={summaryCard}>
          <span style={summaryLabel}>Armverhältnis</span>
          <span style={summaryValue}>{armRatio}</span>
        </div>
        <div style={summaryCard}>
          <span style={summaryLabel}>Ev1 (Erstbelastung)</span>
          <span style={summaryValue}>{result.Ev1.toFixed(2)} MN/m²</span>
        </div>
        <div style={summaryCard}>
          <span style={summaryLabel}>Ev2 (Zweitbelastung)</span>
          <span style={summaryValue}>{result.Ev2.toFixed(2)} MN/m²</span>
        </div>
        <div style={{ ...summaryCard, borderColor: ratioColor }}>
          <span style={summaryLabel}>Ev2 / Ev1</span>
          <span style={{ ...summaryValue, color: ratioColor }}>{result.ratio_Ev2_Ev1.toFixed(2)}</span>
        </div>
        <div style={{ ...summaryCard, borderColor: ratioColor }}>
          <span style={summaryLabel}>Bewertung</span>
          <span style={{ ...summaryValue, color: ratioColor, fontSize: '13px' }}>{result.qualityClass}</span>
        </div>
      </div>

      {/* Phase tables */}
      {renderPhaseTable('Erstbelastung (korrigiert)', result.correctedStress1, '#3498db')}
      {renderPhaseTable('Entlastung (korrigiert)', result.correctedUnloading, '#f39c12')}
      {renderPhaseTable('Zweitbelastung (korrigiert)', result.correctedStress2, '#2ecc71')}
    </div>
  );
};

const tableStyle: React.CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: '13px',
};

const thStyle: React.CSSProperties = {
  padding: '8px 12px',
  textAlign: 'left',
  borderBottom: '2px solid #2a2a4a',
  color: '#eaeaea',
  fontSize: '11px',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
};

const tdStyle: React.CSSProperties = {
  padding: '6px 12px',
  borderBottom: '1px solid #1a1a2e',
  color: '#c4c4c4',
};

const summaryCard: React.CSSProperties = {
  background: '#0d1b2a',
  padding: '14px',
  borderRadius: '8px',
  border: '1px solid #2a2a4a',
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
};

const summaryLabel: React.CSSProperties = {
  color: '#888',
  fontSize: '11px',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
};

const summaryValue: React.CSSProperties = {
  color: '#eaeaea',
  fontSize: '18px',
  fontWeight: 'bold',
};

export default ResultTable;
