import React, { useState } from 'react';
import { MeasurementPoint } from '../utils/calculations';
import { getAvailableDiameters, PLATE_DATA } from '../utils/dinNorms';
import { FormData } from '../types';

interface InputFormProps {
  onSubmit: (data: FormData) => void;
}

const SPACE_COLORS = {
  bg: '#1a1a2e',
  card: '#16213e',
  accent: '#0f3460',
  highlight: '#e94560',
  text: '#c4c4c4',
  textBright: '#eaeaea',
  border: '#2a2a4a',
  inputBg: '#0d1b2a',
};

const defaultPoints = (): MeasurementPoint[] => [
  { settlement_mm: 0, stress_MNm2: 0 },
];

const InputForm: React.FC<InputFormProps> = ({ onSubmit }) => {
  const [plateDiameter, setPlateDiameter] = useState<number>(300);
  const [armRatio, setArmRatio] = useState<'1:1' | '2:1'>('1:1');
  const [firstLoading, setFirstLoading] = useState<MeasurementPoint[]>(defaultPoints());
  const [unloading, setUnloading] = useState<MeasurementPoint[]>(defaultPoints());
  const [secondLoading, setSecondLoading] = useState<MeasurementPoint[]>(defaultPoints());

  const diameters = getAvailableDiameters();

  const updatePoint = (
    phase: 'first' | 'unload' | 'second',
    index: number,
    field: 'settlement_mm' | 'stress_MNm2',
    value: number
  ) => {
    const setters = {
      first: setFirstLoading,
      unload: setUnloading,
      second: setSecondLoading,
    };
    const arrays = {
      first: firstLoading,
      unload: unloading,
      second: secondLoading,
    };

    const updated = [...arrays[phase]];
    updated[index] = { ...updated[index], [field]: value };
    setters[phase](updated);
  };

  const addPoint = (phase: 'first' | 'unload' | 'second') => {
    const setters = {
      first: setFirstLoading,
      unload: setUnloading,
      second: setSecondLoading,
    };
    const arrays = {
      first: firstLoading,
      unload: unloading,
      second: secondLoading,
    };
    setters[phase]([...arrays[phase], { settlement_mm: 0, stress_MNm2: 0 }]);
  };

  const removePoint = (phase: 'first' | 'unload' | 'second', index: number) => {
    const setters = {
      first: setFirstLoading,
      unload: setUnloading,
      second: setSecondLoading,
    };
    const arrays = {
      first: firstLoading,
      unload: unloading,
      second: secondLoading,
    };
    if (arrays[phase].length > 1) {
      setters[phase](arrays[phase].filter((_, i) => i !== index));
    }
  };

  const loadExampleData = () => {
    const stages = PLATE_DATA[plateDiameter]?.stages || [];
    const exFirst: MeasurementPoint[] = stages.map((s, i) => ({
      settlement_mm: (i + 1) * 0.15,
      stress_MNm2: s.normalStress_MNm2,
    }));
    const exUnload: MeasurementPoint[] = [
      { settlement_mm: exFirst[exFirst.length - 1]?.settlement_mm || 0, stress_MNm2: stages[stages.length - 1]?.normalStress_MNm2 || 0 },
      { settlement_mm: (exFirst[exFirst.length - 1]?.settlement_mm || 0) * 0.85, stress_MNm2: (stages[Math.floor(stages.length * 0.6)]?.normalStress_MNm2 || 0) },
      { settlement_mm: (exFirst[exFirst.length - 1]?.settlement_mm || 0) * 0.7, stress_MNm2: (stages[Math.floor(stages.length * 0.3)]?.normalStress_MNm2 || 0) },
      { settlement_mm: (exFirst[exFirst.length - 1]?.settlement_mm || 0) * 0.55, stress_MNm2: stages[0]?.normalStress_MNm2 || 0 },
    ];
    const exSecond: MeasurementPoint[] = stages.map((s, i) => ({
      settlement_mm: (exFirst[exFirst.length - 1]?.settlement_mm || 0) * 0.55 + (i + 1) * 0.08,
      stress_MNm2: s.normalStress_MNm2,
    }));
    setFirstLoading(exFirst);
    setUnloading(exUnload);
    setSecondLoading(exSecond);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      plateDiameter,
      armRatio,
      firstLoading,
      unloading,
      secondLoading,
    });
  };

  const renderPointInputs = (
    label: string,
    phase: 'first' | 'unload' | 'second',
    points: MeasurementPoint[]
  ) => (
    <div style={{ marginBottom: '20px' }}>
      <h3 style={{ color: SPACE_COLORS.textBright, marginBottom: '10px', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '1px' }}>
        {label}
      </h3>
      <div style={{ display: 'grid', gap: '6px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '40px 1fr 1fr 60px', gap: '6px', fontSize: '11px', color: SPACE_COLORS.text, padding: '0 4px' }}>
          <span>#</span>
          <span>Setzung (mm)</span>
          <span>Spannung (MN/m²)</span>
          <span></span>
        </div>
        {points.map((point, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '40px 1fr 1fr 60px', gap: '6px', alignItems: 'center' }}>
            <span style={{ color: SPACE_COLORS.text, fontSize: '12px', textAlign: 'center' }}>{i + 1}</span>
            <input
              type="number"
              step="0.001"
              value={point.settlement_mm}
              onChange={(e) => updatePoint(phase, i, 'settlement_mm', parseFloat(e.target.value) || 0)}
              style={inputStyle}
            />
            <input
              type="number"
              step="0.001"
              value={point.stress_MNm2}
              onChange={(e) => updatePoint(phase, i, 'stress_MNm2', parseFloat(e.target.value) || 0)}
              style={inputStyle}
            />
            <button
              type="button"
              onClick={() => removePoint(phase, i)}
              style={{ ...btnSmall, background: '#4a1528' }}
              disabled={points.length <= 1}
            >
              ✕
            </button>
          </div>
        ))}
        <button type="button" onClick={() => addPoint(phase)} style={btnAdd}>
          + Messpunkt
        </button>
      </div>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} style={{ background: SPACE_COLORS.card, padding: '24px', borderRadius: '12px', border: `1px solid ${SPACE_COLORS.border}` }}>
      <h2 style={{ color: SPACE_COLORS.textBright, marginBottom: '20px', fontSize: '18px' }}>
        Versuchsparameter
      </h2>

      {/* Plate diameter */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
        <div>
          <label style={labelStyle}>Plattendurchmesser (mm)</label>
          <select
            value={plateDiameter}
            onChange={(e) => setPlateDiameter(Number(e.target.value))}
            style={inputStyle}
          >
            {diameters.map((d) => (
              <option key={d} value={d}>{d} mm</option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle}>Armverhältnis</label>
          <select
            value={armRatio}
            onChange={(e) => setArmRatio(e.target.value as '1:1' | '2:1')}
            style={inputStyle}
          >
            <option value="1:1">1:1</option>
            <option value="2:1">2:1</option>
          </select>
        </div>
      </div>

      <button type="button" onClick={loadExampleData} style={{ ...btnAdd, marginBottom: '20px', background: SPACE_COLORS.accent }}>
        Beispieldaten laden (DIN 18134)
      </button>

      {renderPointInputs('Erstbelastung', 'first', firstLoading)}
      {renderPointInputs('Entlastung', 'unload', unloading)}
      {renderPointInputs('Zweitbelastung', 'second', secondLoading)}

      <button type="submit" style={btnSubmit}>
        Auswertung berechnen
      </button>
    </form>
  );
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 10px',
  background: '#0d1b2a',
  border: '1px solid #2a2a4a',
  borderRadius: '6px',
  color: '#eaeaea',
  fontSize: '13px',
  boxSizing: 'border-box',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  color: '#c4c4c4',
  fontSize: '12px',
  marginBottom: '4px',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
};

const btnSmall: React.CSSProperties = {
  padding: '6px 10px',
  border: 'none',
  borderRadius: '6px',
  color: '#eaeaea',
  cursor: 'pointer',
  fontSize: '12px',
};

const btnAdd: React.CSSProperties = {
  padding: '8px 16px',
  background: '#1a1a2e',
  border: '1px dashed #2a2a4a',
  borderRadius: '6px',
  color: '#c4c4c4',
  cursor: 'pointer',
  fontSize: '12px',
  marginTop: '4px',
};

const btnSubmit: React.CSSProperties = {
  width: '100%',
  padding: '14px',
  background: 'linear-gradient(135deg, #e94560, #0f3460)',
  border: 'none',
  borderRadius: '8px',
  color: '#fff',
  fontSize: '16px',
  fontWeight: 'bold',
  cursor: 'pointer',
  marginTop: '10px',
  letterSpacing: '1px',
};

export default InputForm;
