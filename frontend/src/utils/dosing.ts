import { Reading } from "../types";

interface RateSpec {
  product: string;
  amount: number;
  unit: "oz" | "lb";
  perPpm: number;
}

interface ParamRates {
  raise?: RateSpec;
  lower?: RateSpec;
}

// Rule-of-thumb dosing rates per 10,000 gallons of pool water.
const RATES: Record<string, ParamRates> = {
  "free chlorine": { raise: { product: "Liquid Chlorine (10-12%)", amount: 10, unit: "oz", perPpm: 1 } },
  "bromine": { raise: { product: "Sodium Bromide / Bromine Booster", amount: 2.3, unit: "oz", perPpm: 1 } },
  "cyanuric acid": { raise: { product: "Pool Stabilizer / Conditioner (Cyanuric Acid)", amount: 13, unit: "oz", perPpm: 10 } },
  "total hardness": { raise: { product: "Calcium Chloride Hardness Increaser", amount: 1.25, unit: "lb", perPpm: 10 } },
  "salt": { raise: { product: "Pool Salt", amount: 8.3, unit: "lb", perPpm: 100 } },
  "total alkalinity": {
    raise: { product: "Sodium Bicarbonate (Baking Soda)", amount: 1.5, unit: "lb", perPpm: 10 },
    lower: { product: "Muriatic Acid (31%)", amount: 25, unit: "oz", perPpm: 10 },
  },
  "ph": {
    raise: { product: "Soda Ash (Sodium Carbonate)", amount: 6, unit: "oz", perPpm: 0.2 },
    lower: { product: "Muriatic Acid (31%)", amount: 25, unit: "oz", perPpm: 0.2 },
  },
};

function matchKey(parameter: string): string | null {
  const p = parameter.trim().toLowerCase();
  if (p === "ph") return "ph";
  if (p.includes("cyanuric") || p.includes("stabiliz")) return "cyanuric acid";
  if (p.includes("alkalinity")) return "total alkalinity";
  if (p.includes("hardness")) return "total hardness";
  if (p.includes("bromine")) return "bromine";
  if (p.includes("salt")) return "salt";
  if (p.includes("free chlorine")) return "free chlorine";
  return null;
}

function parseIdealTarget(idealRange: string): number | null {
  // Pool chemistry values are never negative, so treat every "-" as a
  // range separator (e.g. "80-120 ppm") rather than a sign.
  const nums = idealRange.match(/\d+\.?\d*/g);
  if (!nums || nums.length === 0) return null;
  const values = nums.map(Number);
  if (values.length === 1) return values[0];
  return (values[0] + values[1]) / 2;
}

export interface DoseResult {
  parameter: string;
  currentValue: number;
  targetValue: number;
  product: string;
  amountText: string;
  direction: "raise" | "lower";
  needsDilutionInstead: boolean;
}

export function computeDose(reading: Reading, gallons: number): DoseResult | null {
  if (reading.value === null || reading.status === "good") return null;

  const key = matchKey(reading.parameter);
  if (!key) return null;

  const target = parseIdealTarget(reading.ideal_range);
  if (target === null) return null;

  const delta = target - reading.value;
  if (Math.abs(delta) < 0.05) return null;

  const direction: "raise" | "lower" = delta > 0 ? "raise" : "lower";
  const rates = RATES[key];
  const spec = rates[direction];

  if (!spec) {
    return {
      parameter: reading.parameter,
      currentValue: reading.value,
      targetValue: target,
      product: "Fresh water dilution",
      amountText: "Partially drain and refill with fresh water",
      direction,
      needsDilutionInstead: true,
    };
  }

  const rawAmount = spec.amount * (gallons / 10000) * (Math.abs(delta) / spec.perPpm);
  const amount = rawAmount >= 10 ? Math.round(rawAmount) : Math.round(rawAmount * 10) / 10;

  let amountText = `${amount} ${spec.unit}`;
  if (spec.unit === "oz" && amount >= 128) {
    amountText += ` (~${(amount / 128).toFixed(1)} gal)`;
  }

  return {
    parameter: reading.parameter,
    currentValue: reading.value,
    targetValue: target,
    product: spec.product,
    amountText,
    direction,
    needsDilutionInstead: false,
  };
}

export function computeAllDoses(readings: Reading[], gallons: number): DoseResult[] {
  return readings
    .map((r) => computeDose(r, gallons))
    .filter((d): d is DoseResult => d !== null);
}
