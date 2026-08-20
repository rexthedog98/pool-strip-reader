# Pool Strip Reader

A web app that reads pool/spa test strips from a photo. Upload a picture of a test strip, and Gemini analyzes each color pad to report chemical readings, then the app calculates exact dosing recommendations for your pool size.

## How it works

1. Upload a photo of a test strip through the React frontend.
2. The FastAPI backend sends the image to Google's Gemini model (`gemini-3.6-flash`) with a structured prompt asking it to read each pad and return chemical readings, ideal ranges, and recommendations as JSON.
3. The frontend displays the readings, and a local dosing calculator (`frontend/src/utils/dosing.ts`) converts out-of-range readings into concrete product amounts (e.g. "10 oz Liquid Chlorine") scaled to your pool's gallon count — no extra API calls needed.

Parameters supported: Free Chlorine, pH, Total Alkalinity, Cyanuric Acid (Stabilizer), Total Hardness, Bromine, and Salt.

## Tech stack

- **Backend:** FastAPI (Python), `google-generativeai` (Gemini), Pillow
- **Frontend:** React 18 + TypeScript, Vite

## Setup

### Backend

```bash
cd backend
python3 -m venv venv
venv/bin/pip install -r requirements.txt
cp .env.example .env   # then add your GEMINI_API_KEY
```

### Frontend

```bash
cd frontend
npm install
```

## Running

From the project root:

```bash
./start.sh
```

This starts the backend on `http://localhost:8000` and the frontend on `http://localhost:5173` (the frontend dev server proxies `/analyze` requests to the backend).

## API

`POST /analyze` — accepts a multipart image upload (`jpeg`, `png`, `webp`, or `heic`, up to 10 MB) and returns a JSON object with detected readings, an overall status, and recommendations.

## Disclaimer

Readings and dosing amounts are estimates generated from a photo. Always verify with a certified pool professional before making significant chemical adjustments.
