import React, { useState } from 'react';
import InputForm from './components/InputForm';
import ResultTable from './components/ResultTable';
import PressureChart from './components/PressureChart';
import ComparisonChart from './components/ComparisonChart';
import { evaluateTest, CalculationResult } from './utils/calculations';
import { FormData } from './types';
import './App.css';

const App: React.FC = () => {
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [formData, setFormData] = useState<FormData | null>(null);

  const handleSubmit = (data: FormData) => {
    const calcResult = evaluateTest({
      plateDiameter: data.plateDiameter,
      armRatio: data.armRatio,
      firstLoading: data.firstLoading,
      unloading: data.unloading,
      secondLoading: data.secondLoading,
    });
    setResult(calcResult);
    setFormData(data);
  };

  return (
    <div style={appStyle}>
      {/* Header */}
      <header style={headerStyle}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0, letterSpacing: '1px' }}>
            Lastplattendruckversuch
          </h1>
          <p style={{ color: '#888', margin: '4px 0 0', fontSize: '13px' }}>
            Auswertung nach DIN 18134:2012-04
          </p>
        </div>
      </header>

      {/* Main content */}
      <main style={mainStyle}>
        <div style={gridStyle}>
          {/* Left column: Input */}
          <div style={{ minWidth: 0 }}>
            <InputForm onSubmit={handleSubmit} />
          </div>

          {/* Right column: Results */}
          <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {result && formData ? (
              <>
                <ResultTable
                  result={result}
                  plateDiameter={formData.plateDiameter}
                  armRatio={formData.armRatio}
                />
                <PressureChart result={result} />
                <ComparisonChart
                  result={result}
                  plateDiameter={formData.plateDiameter}
                  firstLoading={formData.firstLoading}
                  unloading={formData.unloading}
                  secondLoading={formData.secondLoading}
                />
              </>
            ) : (
              <div style={placeholderStyle}>
                <div style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.3 }}>&#9678;</div>
                <h3 style={{ color: '#eaeaea', margin: '0 0 8px' }}>Keine Ergebnisse</h3>
                <p style={{ color: '#888', margin: 0, fontSize: '14px' }}>
                  Geben Sie die Versuchsdaten ein und klicken Sie auf &quot;Auswertung berechnen&quot;,
                  um die Ergebnisse anzuzeigen.
                </p>
                <p style={{ color: '#666', margin: '12px 0 0', fontSize: '12px' }}>
                  Tipp: Nutzen Sie &quot;Beispieldaten laden&quot; im Formular, um einen Testdatensatz zu generieren.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer style={footerStyle}>
        <p>Lastplattendruckversuch-Auswertung &middot; DIN 18134:2012-04 &middot; Alle Berechnungen clientseitig</p>
      </footer>
    </div>
  );
};

const appStyle: React.CSSProperties = {
  minHeight: '100vh',
  background: '#0a0a1a',
  color: '#eaeaea',
  fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
};

const headerStyle: React.CSSProperties = {
  background: '#16213e',
  borderBottom: '1px solid #2a2a4a',
  padding: '20px 0',
};

const mainStyle: React.CSSProperties = {
  maxWidth: '1400px',
  margin: '0 auto',
  padding: '24px',
};

const gridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '420px 1fr',
  gap: '24px',
  alignItems: 'start',
};

const placeholderStyle: React.CSSProperties = {
  background: '#16213e',
  padding: '60px 40px',
  borderRadius: '12px',
  border: '1px solid #2a2a4a',
  textAlign: 'center',
};

const footerStyle: React.CSSProperties = {
  textAlign: 'center',
  padding: '20px',
  color: '#555',
  fontSize: '12px',
  borderTop: '1px solid #1a1a2e',
  marginTop: '40px',
};

export default App;
