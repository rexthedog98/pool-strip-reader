import os
import io
import json
import re
import base64
from contextlib import asynccontextmanager

import PIL.Image
import google.generativeai as genai
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    raise RuntimeError("GEMINI_API_KEY environment variable not set")

genai.configure(api_key=GEMINI_API_KEY)
model = genai.GenerativeModel("gemini-3.6-flash")

ANALYSIS_PROMPT = """You are an expert pool and spa water chemistry analyzer.

Analyze the pool test strip in this photo. Examine each colored pad on the strip and compare it to typical test strip color charts to determine the chemical readings.

Return ONLY a valid JSON object — no markdown fences, no extra text — with this exact structure:
{
  "strip_detected": true,
  "strip_type": "brief description, e.g. '7-in-1 test strip'",
  "confidence": "high | medium | low",
  "readings": [
    {
      "parameter": "parameter name",
      "value": 0.0,
      "unit": "ppm or '' for pH",
      "raw_color": "describe the pad color you see",
      "status": "low | good | high",
      "ideal_range": "e.g. 1-3 ppm"
    }
  ],
  "recommendations": [
    {
      "priority": "high | medium | low",
      "parameter": "affected parameter",
      "action": "specific product or action",
      "amount": "approximate dose per 10,000 gallons or leave empty string if N/A",
      "detail": "brief explanation of why and what happens if ignored"
    }
  ],
  "overall_status": "good | needs_attention | critical",
  "notes": "any caveats about image quality or strip readability"
}

Ideal ranges for reference:
- Free Chlorine: 1–3 ppm (good), <1 low, >5 high
- pH: 7.2–7.6 (good), <7.2 low, >7.6 high
- Total Alkalinity: 80–120 ppm
- Cyanuric Acid (Stabilizer): 30–50 ppm
- Total Hardness: 200–400 ppm
- Bromine: 3–5 ppm
- Salt: 2700–3400 ppm (salt pools only)

If the image does not show a pool test strip, set strip_detected to false and leave readings and recommendations empty.
"""


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield


app = FastAPI(title="Pool Strip Analyzer", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["POST"],
    allow_headers=["*"],
)

ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp", "image/heic"}
MAX_IMAGE_BYTES = 10 * 1024 * 1024  # 10 MB


class AnalysisResponse(BaseModel):
    strip_detected: bool
    strip_type: str = ""
    confidence: str = ""
    readings: list = []
    recommendations: list = []
    overall_status: str = ""
    notes: str = ""


@app.post("/analyze", response_model=AnalysisResponse)
async def analyze_strip(file: UploadFile = File(...)):
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(status_code=400, detail=f"Unsupported file type: {file.content_type}")

    image_bytes = await file.read()
    if len(image_bytes) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=400, detail="Image exceeds 10 MB limit")

    try:
        image = PIL.Image.open(io.BytesIO(image_bytes))
    except Exception:
        raise HTTPException(status_code=400, detail="Could not decode image")

    try:
        response = model.generate_content([ANALYSIS_PROMPT, image])
        raw_text = response.text.strip()
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Gemini API error: {e}")

    # Strip markdown fences if the model wraps the JSON anyway
    raw_text = re.sub(r"^```(?:json)?\s*", "", raw_text)
    raw_text = re.sub(r"\s*```$", "", raw_text)

    try:
        data = json.loads(raw_text)
    except json.JSONDecodeError:
        raise HTTPException(status_code=502, detail="Model returned invalid JSON")

    return AnalysisResponse(**data)
