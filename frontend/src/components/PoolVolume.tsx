import { ChangeEvent } from "react";
import "./PoolVolume.css";

interface Props {
  gallons: number;
  onChange: (gallons: number) => void;
}

const MIN_GALLONS = 1000;
const MAX_GALLONS = 50000;
const STEP = 1000;

function clamp(value: number): number {
  const snapped = Math.round(value / STEP) * STEP;
  return Math.min(MAX_GALLONS, Math.max(MIN_GALLONS, snapped));
}

export default function PoolVolume({ gallons, onChange }: Props) {
  function onSliderChange(e: ChangeEvent<HTMLInputElement>) {
    onChange(Number(e.target.value));
  }

  function onTextChange(e: ChangeEvent<HTMLInputElement>) {
    const raw = Number(e.target.value);
    if (Number.isNaN(raw)) return;
    onChange(raw);
  }

  function onTextBlur() {
    onChange(clamp(gallons));
  }

  return (
    <div className="card volume-card">
      <h2 className="section-title">Pool Volume</h2>
      <p className="volume-hint">Used to scale chemical dosing amounts.</p>
      <div className="volume-controls">
        <input
          type="range"
          min={MIN_GALLONS}
          max={MAX_GALLONS}
          step={STEP}
          value={gallons}
          onChange={onSliderChange}
          className="volume-slider"
        />
        <div className="volume-input-wrap">
          <input
            type="number"
            min={MIN_GALLONS}
            step={STEP}
            value={gallons}
            onChange={onTextChange}
            onBlur={onTextBlur}
            className="volume-input"
          />
          <span className="volume-unit">gallons</span>
        </div>
      </div>
    </div>
  );
}
