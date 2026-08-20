import { useState } from "react";
import { AnalysisResult } from "./types";
import ImageUploader from "./components/ImageUploader";
import ChemicalReadings from "./components/ChemicalReadings";
import Recommendations from "./components/Recommendations";
import PoolVolume from "./components/PoolVolume";
import DosingCalculator from "./components/DosingCalculator";
import "./App.css";

export default function App() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [gallons, setGallons] = useState(10000);

  async function handleImageSelected(file: File) {
    setError(null);
    setResult(null);
    setPreviewUrl(URL.createObjectURL(file));
    setLoading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/analyze", { method: "POST", body: formData });
      if (!res.ok) {
        const detail = await res.json().catch(() => ({ detail: "Unknown error" }));
        throw new Error(detail.detail ?? "Server error");
      }
      const data: AnalysisResult = await res.json();
      setResult(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setResult(null);
    setError(null);
    setPreviewUrl(null);
  }

  const overallLabel: Record<string, string> = {
    good: "All Good",
    needs_attention: "Needs Attention",
    critical: "Critical",
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">🏊</span>
            <div>
              <h1>Pool Strip Analyzer</h1>
              <p>Upload a photo of your test strip for instant chemical analysis</p>
            </div>
          </div>
        </div>
      </header>

      <main className="main">
        <PoolVolume gallons={gallons} onChange={setGallons} />

        {!result && !loading && (
          <ImageUploader onImageSelected={handleImageSelected} previewUrl={previewUrl} />
        )}

        {loading && (
          <div className="card loading-card">
            <div className="spinner" />
            <p className="loading-text">Analyzing your test strip…</p>
            <p className="loading-sub">Gemini is reading each pad color</p>
          </div>
        )}

        {error && (
          <div className="card error-card">
            <p className="error-title">Analysis failed</p>
            <p className="error-detail">{error}</p>
            <button className="btn btn-secondary" onClick={handleReset}>Try again</button>
          </div>
        )}

        {result && !loading && (
          <>
            {!result.strip_detected ? (
              <div className="card error-card">
                <p className="error-title">No test strip detected</p>
                <p className="error-detail">
                  Make sure the strip is flat, well-lit, and fully visible in the photo.
                </p>
                <button className="btn btn-secondary" onClick={handleReset}>Try again</button>
              </div>
            ) : (
              <>
                <div className="result-header card">
                  <div className="result-meta">
                    {previewUrl && (
                      <img src={previewUrl} alt="Uploaded strip" className="thumb" />
                    )}
                    <div>
                      <p className="strip-type">{result.strip_type}</p>
                      <span className={`badge badge-${result.overall_status}`}>
                        {overallLabel[result.overall_status] ?? result.overall_status}
                      </span>
                      <span className={`badge badge-confidence badge-conf-${result.confidence}`}>
                        {result.confidence} confidence
                      </span>
                    </div>
                  </div>
                  {result.notes && <p className="notes">{result.notes}</p>}
                  <button className="btn btn-secondary reset-btn" onClick={handleReset}>
                    Analyze another strip
                  </button>
                </div>

                <ChemicalReadings readings={result.readings} />
                <DosingCalculator readings={result.readings} gallons={gallons} />
                <Recommendations recommendations={result.recommendations} />
              </>
            )}
          </>
        )}
      </main>

      <footer className="footer">
        <p>Results are estimates — always verify with a certified pool professional for critical decisions.</p>
      </footer>
    </div>
  );
}
