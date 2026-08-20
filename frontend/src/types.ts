export interface Reading {
  parameter: string;
  value: number | null;
  unit: string;
  raw_color: string;
  status: "low" | "good" | "high";
  ideal_range: string;
}

export interface Recommendation {
  priority: "high" | "medium" | "low";
  parameter: string;
  action: string;
  amount: string;
  detail: string;
}

export interface AnalysisResult {
  strip_detected: boolean;
  strip_type: string;
  confidence: "high" | "medium" | "low";
  readings: Reading[];
  recommendations: Recommendation[];
  overall_status: "good" | "needs_attention" | "critical";
  notes: string;
}
