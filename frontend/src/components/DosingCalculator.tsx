import { Reading } from "../types";
import { computeAllDoses } from "../utils/dosing";
import "./DosingCalculator.css";

interface Props {
  readings: Reading[];
  gallons: number;
}

export default function DosingCalculator({ readings, gallons }: Props) {
  const doses = computeAllDoses(readings, gallons);

  return (
    <div className="card dosing-card">
      <h2 className="section-title">Dosing Calculator</h2>
      <p className="dosing-hint">
        Calculated for a {gallons.toLocaleString()} gallon pool.
      </p>

      {doses.length === 0 ? (
        <p className="dosing-empty">No dosing needed — every reading is within range.</p>
      ) : (
        <ul className="dosing-list">
          {doses.map((d, i) => (
            <li key={i} className="dosing-item">
              <div className="dosing-top">
                <span className="dosing-param">{d.parameter}</span>
                <span className={`dosing-direction dosing-${d.direction}`}>
                  {d.direction === "raise" ? "Raise" : "Lower"}
                </span>
              </div>
              <p className="dosing-product">{d.product}</p>
              <p className="dosing-amount">{d.amountText}</p>
              <p className="dosing-detail">
                Current {d.currentValue} → Target {Math.round(d.targetValue * 100) / 100}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
