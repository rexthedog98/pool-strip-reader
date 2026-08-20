import { Recommendation } from "../types";
import "./Recommendations.css";

interface Props {
  recommendations: Recommendation[];
}

const PRIORITY_ORDER: Record<string, number> = { high: 0, medium: 1, low: 2 };
const PRIORITY_LABEL: Record<string, string> = { high: "High Priority", medium: "Medium", low: "Low" };

export default function Recommendations({ recommendations }: Props) {
  if (recommendations.length === 0) {
    return (
      <div className="card rec-card">
        <h2 className="section-title">Recommendations</h2>
        <p className="rec-empty">Your pool chemistry looks great — no action needed!</p>
      </div>
    );
  }

  const sorted = [...recommendations].sort(
    (a, b) => (PRIORITY_ORDER[a.priority] ?? 9) - (PRIORITY_ORDER[b.priority] ?? 9)
  );

  return (
    <div className="card rec-card">
      <h2 className="section-title">Recommendations</h2>
      <ul className="rec-list">
        {sorted.map((rec, i) => (
          <li key={i} className={`rec-item rec-${rec.priority}`}>
            <div className="rec-header">
              <span className="rec-param">{rec.parameter}</span>
              <span className={`rec-badge priority-${rec.priority}`}>
                {PRIORITY_LABEL[rec.priority] ?? rec.priority}
              </span>
            </div>
            <p className="rec-action">{rec.action}</p>
            {rec.amount && (
              <p className="rec-amount">Dose: {rec.amount}</p>
            )}
            <p className="rec-detail">{rec.detail}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
