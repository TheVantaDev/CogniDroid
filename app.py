"""
CogniDroid Web UI — Lightweight Demo Backend
Serves the CogniDroid Flask templates with file selection, simulated async queue,
and hardcoded analysis profiles (while VirusTotal, LLM API, and Frida sandbox
require external API keys and host infrastructure).
"""

from __future__ import annotations

import copy
import hashlib
import json
import os
import threading
import time
import uuid
from datetime import datetime
from pathlib import Path
from typing import Any

from flask import Flask, flash, jsonify, redirect, render_template, request, url_for
from werkzeug.utils import secure_filename

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"


def load_demo_data() -> dict[str, Any]:
    raw = (STATIC_DIR / "demo_data.js").read_text(encoding="utf-8")
    start = raw.index("{")
    end = raw.rindex("}") + 1
    return json.loads(raw[start:end])


DEMO_DATA = load_demo_data()
PRESETS: dict[str, dict[str, str]] = DEMO_DATA["presets"]
PROFILES: dict[str, dict[str, Any]] = DEMO_DATA["profiles"]
MAX_UPLOAD_MB: int = int(DEMO_DATA.get("max_upload_mb", 100))

app = Flask(__name__, template_folder="templates", static_folder="static")
app.secret_key = os.environ.get("SECRET_KEY", "cognidroid-demo-preview-key")
app.config["MAX_CONTENT_LENGTH"] = MAX_UPLOAD_MB * 1024 * 1024

JOBS_LOCK = threading.Lock()
JOBS: dict[str, dict[str, Any]] = {}


def _now_str() -> str:
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")


def pick_profile_key(filename: str) -> str:
    lower = (filename or "").lower()
    if any(k in lower for k in ("clean", "safe", "benign", "calc", "notes", "legit", "hello")):
        return "benign_clean"
    if any(k in lower for k in ("spy", "rat", "cam", "mic", "whatsapp", "track", "monitor")):
        return "spyware_rat"
    if any(k in lower for k in ("mod", "crack", "free", "pro", "ad", "game", "unlock")):
        return "adware_suspicious"
    if any(k in lower for k in ("bank", "sbi", "pay", "upi", "kyc", "axis", "hdfc", "icici", "trojan", "fraud")):
        return "banking_trojan"
    keys = ["banking_trojan", "spyware_rat", "adware_suspicious"]
    digest = hashlib.sha256(lower.encode("utf-8")).digest()[0]
    return keys[digest % len(keys)]


def _init_sample_jobs() -> None:
    for item in DEMO_DATA.get("sample_jobs", []):
        job_id = item["id"]
        preset_key = item.get("preset", "analyze")
        preset_info = PRESETS.get(preset_key, PRESETS["analyze"])
        JOBS[job_id] = {
            "id": job_id,
            "sample_name": item["sample_name"],
            "preset": preset_key,
            "preset_label": preset_info["label"],
            "enable_ai": bool(item.get("enable_ai", True)),
            "profile_key": item.get("profile_key", "banking_trojan"),
            "status": item.get("status", "completed"),
            "created_at_text": item.get("created_at_text", _now_str()),
            "started_at_text": item.get("started_at_text", _now_str()),
            "finished_at_text": item.get("finished_at_text", _now_str()),
            "duration": item.get("duration", 3),
            "error_message": None,
            "file_size_bytes": item.get("file_size_bytes"),
        }


_init_sample_jobs()


def _queue_stats_unlocked() -> dict[str, int]:
    queued_ids = [j["id"] for j in JOBS.values() if j["status"] == "queued"]
    running_count = sum(1 for j in JOBS.values() if j["status"] == "running")
    return {
        "queued": len(queued_ids),
        "running": running_count,
        "total": len(JOBS),
    }


def _queue_position_unlocked(job_id: str) -> int | None:
    queued_ids = [j["id"] for j in JOBS.values() if j["status"] == "queued"]
    if job_id in queued_ids:
        return queued_ids.index(job_id) + 1
    return None


def _summarize_job_unlocked(job: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": job["id"],
        "sample_name": job["sample_name"],
        "preset_label": job["preset_label"],
        "status": job["status"],
        "queue_position": _queue_position_unlocked(job["id"]),
        "created_at_text": job["created_at_text"],
        "duration": job["duration"],
    }


def _build_job_view(job: dict[str, Any]) -> dict[str, Any]:
    profile = copy.deepcopy(PROFILES.get(job["profile_key"], PROFILES["banking_trojan"]))
    stats = _queue_stats_unlocked()
    enable_ai = job.get("enable_ai", True)
    preset = job.get("preset", "analyze")

    ai_output = profile.get("ai_output", "") if enable_ai else ""
    ai_iocs = profile.get("ai_iocs", []) if enable_ai else []

    metadata = list(profile.get("metadata", []))
    metadata.insert(0, {"label": "Uploaded Sample", "value": job["sample_name"]})
    if job.get("file_size_bytes") is not None:
        size_kb = max(1, round(job["file_size_bytes"] / 1024))
        metadata.insert(1, {"label": "File Size", "value": f"{size_kb} KB"})

    report_ui = {
        "ai_output": ai_output,
        "ai_iocs": ai_iocs,
        "heuristic_score": {
            "heuristic_score": profile["risk_score"],
            "risk_label": profile["risk_label"],
            "vt_contribution": "API_KEY_REQUIRED",
            "vt_detection_ratio": profile.get("vt_ratio", "API Key Required"),
            "vt_threat_type": "Preview",
            "vt_threat_family": profile.get("vt_family", ""),
            "drebin_score": profile.get("drebin_score"),
            "drebin_probability": profile.get("drebin_probability"),
            "triggered_combinations": profile.get("triggered_combinations", []),
        },
        "metadata": metadata,
        "vt_section": profile.get("vt_section"),
        "categories": profile.get("categories", []),
        "permissions": profile.get("permissions", []),
        "permissions_section": profile.get("permissions_section"),
        "mitre_rows": profile.get("mitre_rows", []),
        "interesting_patterns": profile.get("interesting_patterns", []),
        "source_pattern_rows": profile.get("source_pattern_rows", []),
        "matched_rules_rows": profile.get("matched_rules_rows", []),
        "sections": profile.get("sections", []),
        "extra_panels": profile.get("extra_panels", []),
        "windows_api_categories": [],
        "script_analysis_section": {"available": False},
    }

    dyn_loaded = preset in ("analyze", "dynamic")

    return {
        "id": job["id"],
        "sample_name": job["sample_name"],
        "preset_label": job["preset_label"],
        "status": job["status"],
        "created_at_text": job["created_at_text"],
        "started_at_text": job.get("started_at_text", "-"),
        "finished_at_text": job.get("finished_at_text", "-"),
        "duration": job.get("duration"),
        "queue_position": _queue_position_unlocked(job["id"]),
        "queued_total": stats["queued"],
        "report_file_label": f"{job['sample_name']}.report.json (demo)",
        "ai_file_label": f"{job['sample_name']}.ai.txt (preview)" if enable_ai else None,
        "error_message": job.get("error_message"),
        "report_load_error": None,
        "report_loaded": job["status"] == "completed",
        "report_expected": True,
        "ai_ui": {"ai_output": ai_output, "ai_iocs": ai_iocs},
        "dyn_loaded": dyn_loaded,
        "dyn_ui": profile.get("dyn_ui", {"extracted_urls": [], "frida_hooks": [], "logcat_outputs": {"file": [], "intent": []}}),
        "report_ui": report_ui,
    }


def _build_pdf_payload(job: dict[str, Any]) -> dict[str, Any]:
    profile = PROFILES.get(job["profile_key"], PROFILES["banking_trojan"])
    perms = []
    for row in profile.get("permissions_section", {}).get("rows", []):
        perms.append({
            "name": row["name"].replace("android.permission.", ""),
            "level": row["state_label"].title() if row["state"] in ("dangerous", "special") else "Normal",
        })
    return {
        "app_name": profile.get("app_name", job["sample_name"]),
        "sample_name": job["sample_name"],
        "package_name": profile.get("package_name", "com.demo.sample"),
        "preset_label": job["preset_label"],
        "created_at": job["created_at_text"],
        "duration": job.get("duration", 2),
        "generated_at": datetime.utcnow().strftime("%a, %d %b %Y %H:%M:%S UTC"),
        "risk_score": profile.get("risk_score", 0),
        "risk_label": profile.get("risk_label", "LOW"),
        "triggered_rules": profile.get("triggered_rules", []),
        "triggered_combinations": profile.get("triggered_combinations", []),
        "permissions": perms,
        "yara_count": len(profile.get("matched_rules_rows", [])),
        "vt_ratio": profile.get("vt_ratio", "API Key Required"),
        "vt_family": profile.get("vt_family", ""),
        "ai_text": profile.get("ai_output", "") if job.get("enable_ai", True) else "",
    }


def _simulate_job_lifecycle(job_id: str) -> None:
    time.sleep(0.8)
    with JOBS_LOCK:
        job = JOBS.get(job_id)
        if not job:
            return
        job["status"] = "running"
        job["started_at_text"] = _now_str()

    time.sleep(1.4)
    with JOBS_LOCK:
        job = JOBS.get(job_id)
        if not job:
            return
        job["status"] = "completed"
        job["finished_at_text"] = _now_str()
        job["duration"] = 2


@app.route("/")
def index() -> str:
    with JOBS_LOCK:
        recent = [_summarize_job_unlocked(j) for j in reversed(list(JOBS.values()))][:6]
    return render_template(
        "index.html",
        presets=PRESETS,
        max_upload_mb=MAX_UPLOAD_MB,
        recent_jobs=recent,
        deployment_notice=DEMO_DATA.get("deployment_notice", ""),
    )


@app.route("/analyze", methods=["POST"])
def run_analysis_route():
    sample = request.files.get("sample")
    if not sample or not sample.filename:
        flash("Please select a file to analyze.", "error")
        return redirect(url_for("index"))

    safe_name = secure_filename(sample.filename) or "sample.apk"
    sample.stream.seek(0, os.SEEK_END)
    file_size = sample.stream.tell()

    preset_key = request.form.get("preset", "analyze")
    if preset_key not in PRESETS:
        preset_key = "analyze"
    enable_ai = request.form.get("enable_ai") == "1"

    job_id = f"job-{uuid.uuid4().hex[:8]}"
    with JOBS_LOCK:
        JOBS[job_id] = {
            "id": job_id,
            "sample_name": safe_name,
            "preset": preset_key,
            "preset_label": PRESETS[preset_key]["label"],
            "enable_ai": enable_ai,
            "profile_key": pick_profile_key(safe_name),
            "status": "queued",
            "created_at_text": _now_str(),
            "started_at_text": "-",
            "finished_at_text": "-",
            "duration": None,
            "error_message": None,
            "file_size_bytes": file_size,
        }

    worker = threading.Thread(target=_simulate_job_lifecycle, args=(job_id,), daemon=True)
    worker.start()

    return redirect(url_for("job_result", job_id=job_id))


@app.route("/jobs")
def jobs_dashboard() -> str:
    with JOBS_LOCK:
        jobs_list = [_summarize_job_unlocked(j) for j in reversed(list(JOBS.values()))]
        stats = _queue_stats_unlocked()
    return render_template("jobs.html", jobs=jobs_list, queue_stats=stats)


@app.route("/jobs/<job_id>")
def job_result(job_id: str):
    with JOBS_LOCK:
        job = JOBS.get(job_id)
        if not job:
            flash(f"Job '{job_id}' was not found.", "error")
            return redirect(url_for("jobs_dashboard"))
        job_view = _build_job_view(job)
    auto_refresh = job_view["status"] in ("queued", "running")
    return render_template("result.html", job=job_view, auto_refresh=auto_refresh, refresh_seconds=2)


@app.route("/api/jobs")
def jobs_api():
    with JOBS_LOCK:
        jobs_list = [_summarize_job_unlocked(j) for j in reversed(list(JOBS.values()))]
        stats = _queue_stats_unlocked()
    return jsonify({"queue": stats, "jobs": jobs_list})


@app.route("/api/jobs/<job_id>/report")
def job_report_api(job_id: str):
    with JOBS_LOCK:
        job = JOBS.get(job_id)
        if not job:
            return jsonify({"error": "Job not found"}), 404
        if job["status"] != "completed":
            return jsonify({"error": "Analysis not completed yet"}), 409
        payload = _build_pdf_payload(job)
    return jsonify(payload)


@app.route("/health")
def health_check():
    return jsonify({"status": "ok", "mode": "demo-preview"})


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
