# CogniDroid Web UI (Deployed Preview)

This repository contains the **CogniDroid** Android malware analysis Web UI and simulated preview backend.

## What Is Included in This Deployment

- **Frontend Web UI** (`index.html`, `jobs.html`, `result.html`, `templates/`, `static/`):
  - Sample file selection & drag-and-drop upload
  - Analysis profile selector (`Full Static + ML Scan`, `MITRE ATT&CK Mapping`, `YARA Threat Hunt`, `Behavioral Sandbox Preview`)
  - Live Queue Monitor with status transitions and toast notifications
  - Threat Score & DREBIN-215 ML Ring visualization
  - Android Permissions & Compound Risk Signal breakdown
  - MITRE ATT&CK Mapping, YARA Rule Matches, & Category Heatmap
  - Interactive **Cytoscape.js Attack Journey Graph**
  - Client-side **A4 PDF Report** export via jsPDF (`static/pdf_report.js`)
- **Lightweight Python Backend** (`app.py`, `requirements.txt`, `Procfile`):
  - Flask server serving the Jinja2 templates, `/analyze` upload endpoint, `/api/jobs` queue polling API, and `/api/jobs/<id>/report` JSON endpoint with deterministic pre-computed analysis profiles.

## External Components Not Included (Require API Keys / Host Infrastructure)

To keep this deployment self-contained and key-free, the following backend integrations run in **Preview Mode** using pre-computed sample profiles:

1. **VirusTotal Live Scan** — requires a paid/configured `VT_API_KEY`.
2. **Live LLM Narrative Generation (`--ai`)** — requires `GEMINI_API_KEY` / `OPENAI_API_KEY`.
3. **Live Dynamic Behavioral Sandbox (Frida + Emulator)** — requires a rooted Android emulator / ADB host environment.

## Running Locally or Deploying

### Option 1: Static Website (GitHub Pages / Netlify / Vercel Static)
Simply deploy the repository root (`index.html`, `jobs.html`, `result.html`, `static/`). No build step or backend server is required.

### Option 2: Python Flask Backend (Render / Railway / Local)
```bash
pip install -r requirements.txt
python app.py
```
Then open `http://localhost:5000`.
