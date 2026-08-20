import { Reading } from "../types";
import "./ChemicalReadings.css";

interface Props {
  readings: Reading[];
}

const STATUS_LABEL: Record<string, string> = {
  low: "Low",
  good: "Good",
  high: "High",
};

export default function ChemicalReadings({ readings }: Props) {
  if (readings.length === 0) return null;

  return (
    <div className="card readings-card">
      <h2 className="section-title">Chemical Readings</h2>
      <div className="readings-grid">
        {readings.map((r) => (
          <div key={r.parameter} className={`reading-item reading-${r.status}`}>
            <div className="reading-top">
              <span className="reading-param">{r.parameter}</span>
              <span className={`reading-badge status-${r.status}`}>
                {STATUS_LABEL[r.status] ?? r.status}
              </span>
            </div>
            <div className="reading-value">
              {r.value !== null ? (
                <>
                  <span className="reading-number">{r.value}</span>
                  {r.unit && <span className="reading-unit"> {r.unit}</span>}
                </>
              ) : (
                <span className="reading-unreadable">Unreadable</span>
              )}
            </div>
            <div className="reading-meta">
              <span className="reading-ideal">Ideal: {r.ideal_range}</span>
              {r.raw_color && (
                <span className="reading-color">Pad color: {r.raw_color}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
