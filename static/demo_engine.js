/* CogniDroid Static Demo Engine
 * Powers index.html, jobs.html, and result.html in pure static hosting mode
 * (GitHub Pages / Netlify / Vercel / local browser) using window.COGNIDROID_DEMO.
 */
(function () {
  "use strict";

  const STORAGE_KEY = "cognidroid_demo_jobs_v1";

  function getDemoData() {
    return window.COGNIDROID_DEMO || { presets: {}, sample_jobs: [], profiles: {}, max_upload_mb: 100 };
  }

  function esc(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function formatTimestamp(ms) {
    const d = new Date(ms);
    const pad = (n) => String(n).padStart(2, "0");
    return (
      d.getFullYear() +
      "-" +
      pad(d.getMonth() + 1) +
      "-" +
      pad(d.getDate()) +
      " " +
      pad(d.getHours()) +
      ":" +
      pad(d.getMinutes()) +
      ":" +
      pad(d.getSeconds())
    );
  }

  function pickProfileKey(filename) {
    const lower = String(filename || "").toLowerCase();
    if (/clean|safe|benign|calc|notes|legit|hello/.test(lower)) return "benign_clean";
    if (/spy|rat|cam|mic|whatsapp|track|monitor/.test(lower)) return "spyware_rat";
    if (/mod|crack|free|pro|ad|game|unlock/.test(lower)) return "adware_suspicious";
    if (/bank|sbi|pay|upi|kyc|axis|hdfc|icici|trojan|fraud/.test(lower)) return "banking_trojan";
    const keys = ["banking_trojan", "spyware_rat", "adware_suspicious"];
    let hash = 0;
    for (let i = 0; i < lower.length; i++) {
      hash = (hash * 31 + lower.charCodeAt(i)) >>> 0;
    }
    return keys[hash % keys.length];
  }

  function loadJobs() {
    const data = getDemoData();
    let jobs = null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          jobs = parsed;
        }
      }
    } catch (_err) {
      jobs = null;
    }

    if (!jobs) {
      jobs = (data.sample_jobs || []).map((j) => {
        const presetInfo = (data.presets && data.presets[j.preset]) || { label: "Full Static + ML Scan" };
        return {
          ...j,
          preset_label: j.preset_label || presetInfo.label,
        };
      });
      saveJobs(jobs);
    }

    return advanceSimulatedJobs(jobs);
  }

  function saveJobs(jobs) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
    } catch (_err) {
      // Ignore storage quota errors in restricted private browsers.
    }
  }

  function advanceSimulatedJobs(jobs) {
    const now = Date.now();
    let changed = false;
    const updated = jobs.map((job) => {
      if (!job.created_at_ms || job.status === "completed" || job.status === "failed") {
        return job;
      }
      const elapsed = now - job.created_at_ms;
      const copy = { ...job };
      if (elapsed >= 1900) {
        copy.status = "completed";
        copy.started_at_text = copy.started_at_text !== "-" ? copy.started_at_text : formatTimestamp(job.created_at_ms + 700);
        copy.finished_at_text = formatTimestamp(job.created_at_ms + 1900);
        copy.duration = 2;
        changed = true;
      } else if (elapsed >= 700 && copy.status !== "running") {
        copy.status = "running";
        copy.started_at_text = formatTimestamp(job.created_at_ms + 700);
        changed = true;
      }
      return copy;
    });
    if (changed) {
      saveJobs(updated);
    }
    return updated;
  }

  function getQueueStats(jobs) {
    const queued = jobs.filter((j) => j.status === "queued").length;
    const running = jobs.filter((j) => j.status === "running").length;
    return { queued, running, total: jobs.length };
  }

  function createJob(filename, fileSizeBytes, presetKey, enableAi) {
    const data = getDemoData();
    const presets = data.presets || {};
    const validPreset = presets[presetKey] ? presetKey : "analyze";
    const now = Date.now();
    const job = {
      id: "job-" + Math.random().toString(16).slice(2, 10),
      sample_name: filename || "sample.apk",
      file_size_bytes: typeof fileSizeBytes === "number" ? fileSizeBytes : null,
      preset: validPreset,
      preset_label: presets[validPreset].label,
      enable_ai: Boolean(enableAi),
      profile_key: pickProfileKey(filename),
      status: "queued",
      created_at_ms: now,
      created_at_text: formatTimestamp(now),
      started_at_text: "-",
      finished_at_text: "-",
      duration: null,
    };

    const jobs = loadJobs();
    jobs.unshift(job);
    saveJobs(jobs.slice(0, 30));
    return job;
  }

  function getProfileForJob(job) {
    const data = getDemoData();
    const profiles = data.profiles || {};
    return profiles[job.profile_key] || profiles.banking_trojan;
  }

  function buildPdfPayload(jobId) {
    const jobs = loadJobs();
    const job = jobs.find((j) => j.id === jobId) || jobs[0];
    if (!job) {
      throw new Error("Job not found");
    }
    if (job.status !== "completed") {
      throw new Error("Analysis not completed yet");
    }
    const profile = getProfileForJob(job);
    const rows = (profile.permissions_section && profile.permissions_section.rows) || [];
    const perms = rows.map((row) => ({
      name: String(row.name || "").replace("android.permission.", ""),
      level: row.state === "dangerous" || row.state === "special"
        ? row.state_label.charAt(0).toUpperCase() + row.state_label.slice(1).toLowerCase()
        : "Normal",
    }));

    return {
      app_name: profile.app_name || job.sample_name,
      sample_name: job.sample_name,
      package_name: profile.package_name || "com.demo.sample",
      preset_label: job.preset_label,
      created_at: job.created_at_text,
      duration: job.duration ?? 2,
      generated_at: new Date().toUTCString(),
      risk_score: profile.risk_score || 0,
      risk_label: profile.risk_label || "LOW",
      triggered_rules: profile.triggered_rules || [],
      triggered_combinations: profile.triggered_combinations || [],
      permissions: perms,
      yara_count: (profile.matched_rules_rows || []).length,
      vt_ratio: profile.vt_ratio || "API Key Required",
      vt_family: profile.vt_family || "",
      ai_text: job.enable_ai ? (profile.ai_output || "") : "",
    };
  }

  function renderRecentCards(container, jobs) {
    if (!container) return;
    const recent = jobs.slice(0, 6);
    if (!recent.length) {
      container.innerHTML = "";
      return;
    }
    container.innerHTML = recent
      .map(
        (row) => `
      <article class="recent-job-card" data-job-id="${esc(row.id)}">
        <p class="recent-sample">${esc(row.sample_name)}</p>
        <p class="meta">${esc(row.preset_label)}</p>
        <div class="recent-row">
          <span class="job-pill ${esc(row.status)} js-recent-status">${esc(row.status)}</span>
          <a class="open-report-link ${esc(row.status)} js-recent-open" href="result.html?id=${encodeURIComponent(row.id)}">Open Report</a>
        </div>
      </article>`
      )
      .join("");
  }

  function initStaticIndex() {
    const data = getDemoData();
    const noticeEl = document.getElementById("demo-notice-text");
    if (noticeEl && data.deployment_notice) {
      noticeEl.textContent = data.deployment_notice;
    }

    const maxMbEl = document.getElementById("max-upload-label");
    if (maxMbEl) {
      maxMbEl.textContent = `Max file size: ${data.max_upload_mb || 100} MB (client-side preview selection)`;
    }

    const presetGrid = document.getElementById("preset-grid");
    if (presetGrid && data.presets) {
      presetGrid.innerHTML = Object.entries(data.presets)
        .filter(([k]) => k !== "vtFile")
        .map(
          ([key, preset]) => `
          <label class="preset-card ${key === "analyze" ? "selected" : ""}">
            <input type="radio" name="preset" value="${esc(key)}" ${key === "analyze" ? "checked" : ""}>
            <span class="preset-label">${esc(preset.label)}</span>
            <span class="preset-desc">${esc(preset.description)}</span>
          </label>`
        )
        .join("");

      presetGrid.querySelectorAll("input[type='radio']").forEach((node) => {
        node.addEventListener("change", () => {
          presetGrid.querySelectorAll(".preset-card").forEach((c) => {
            const r = c.querySelector("input[type='radio']");
            c.classList.toggle("selected", Boolean(r && r.checked));
          });
        });
      });
    }

    const recentGrid = document.getElementById("recent-grid");
    const refreshRecent = () => {
      const jobs = loadJobs();
      renderRecentCards(recentGrid, jobs);
    };
    refreshRecent();
    window.setInterval(refreshRecent, 900);

    const form = document.getElementById("analysis-form");
    const fileInput = document.getElementById("sample");
    const overlay = document.getElementById("loading-overlay");

    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        const file = fileInput && fileInput.files && fileInput.files[0];
        if (!file) {
          if (overlay) overlay.hidden = true;
          alert("Please select an APK or sample file first.");
          return;
        }
        if (overlay) overlay.hidden = false;
        const selectedPreset = form.querySelector("input[name='preset']:checked");
        const aiCheckbox = form.querySelector("input[name='enable_ai']");
        const job = createJob(
          file.name,
          file.size,
          selectedPreset ? selectedPreset.value : "analyze",
          aiCheckbox ? aiCheckbox.checked : true
        );
        window.location.href = `result.html?id=${encodeURIComponent(job.id)}`;
      });
    }
  }

  function initStaticJobs() {
    const statsLine = document.getElementById("queue-stats-line");
    const body = document.getElementById("jobs-table-body");
    const knownStatus = new Map();

    function render() {
      const jobs = loadJobs();
      const stats = getQueueStats(jobs);
      if (statsLine) {
        statsLine.textContent = `Queued: ${stats.queued} | Running: ${stats.running} | Total: ${stats.total}`;
      }
      if (!body) return;

      if (!jobs.length) {
        body.innerHTML = '<tr><td colspan="7">No jobs yet.</td></tr>';
        return;
      }

      jobs.forEach((row) => {
        const prev = knownStatus.get(row.id);
        if (
          (prev === "queued" || prev === "running") &&
          (row.status === "completed" || row.status === "failed") &&
          window.QSNotify &&
          typeof window.QSNotify.analysisFinished === "function"
        ) {
          window.QSNotify.analysisFinished({
            jobId: row.id,
            status: row.status,
            sampleName: row.sample_name,
            jobUrl: `result.html?id=${encodeURIComponent(row.id)}`,
          });
        }
        knownStatus.set(row.id, row.status);
      });

      body.innerHTML = jobs
        .map((row) => {
          const duration = row.duration !== null && row.duration !== undefined ? `${row.duration}s` : "-";
          const jobUrl = `result.html?id=${encodeURIComponent(row.id)}`;
          const dlBtn =
            row.status === "completed"
              ? `<button class="btn-download-report" id="dl-btn-${esc(row.id)}" onclick="downloadJobReport('${esc(row.id)}', this)" title="Download PDF report">⬇ PDF</button>`
              : `<span style="opacity:0.35;font-size:0.78rem;">—</span>`;
          return `<tr>
            <td>${esc(row.sample_name)}</td>
            <td>${esc(row.preset_label)}</td>
            <td><span class="job-pill ${esc(row.status)}">${esc(row.status)}</span></td>
            <td>${esc(row.created_at_text)}</td>
            <td>${esc(duration)}</td>
            <td><a class="open-link ${esc(row.status)}" href="${jobUrl}">Open</a></td>
            <td>${dlBtn}</td>
          </tr>`;
        })
        .join("");
    }

    render();
    window.setInterval(render, 600);
  }

  function renderResultMarkup(job) {
    const profile = getProfileForJob(job);
    const data = getDemoData();
    const enableAi = job.enable_ai !== false;
    const aiText = enableAi ? profile.ai_output || "" : "";
    const aiIocs = enableAi ? profile.ai_iocs || [] : [];
    const dynLoaded = job.preset === "analyze" || job.preset === "dynamic";
    const dynUi = profile.dyn_ui || { extracted_urls: [], frida_hooks: [], logcat_outputs: { file: [], intent: [] } };

    const statusBadgeClass =
      job.status === "completed" ? "ok" : job.status === "failed" ? "bad" : job.status === "running" ? "run" : "queue";

    const rscore = Number(profile.risk_score || 0);
    const risklvl = String(profile.risk_label || "LOW").toUpperCase();
    const scoreColor = risklvl === "CRITICAL" || risklvl === "HIGH" ? "#ff4d4d" : risklvl === "MEDIUM" ? "#ffa64d" : "#4dff91";
    const scoreGlow =
      risklvl === "CRITICAL" || risklvl === "HIGH"
        ? "rgba(255,77,77,0.35)"
        : risklvl === "MEDIUM"
          ? "rgba(255,166,77,0.35)"
          : "rgba(77,255,145,0.30)";

    const drebPct = Math.round((Number(profile.drebin_probability || 0) * 100) * 10) / 10;
    const drebColor = drebPct >= 60 ? "#ff4d4d" : drebPct >= 30 ? "#ffa64d" : "#4dff91";
    const drebGlow = drebPct >= 60 ? "rgba(255,77,77,0.35)" : drebPct >= 30 ? "rgba(255,166,77,0.35)" : "rgba(77,255,145,0.30)";
    const drebDash = Math.round((drebPct / 100) * 339 * 10) / 10;
    const drebLabel = drebPct >= 60 ? "High ML Risk" : drebPct >= 30 ? "Moderate ML Risk" : "Low ML Risk";

    const permSection = profile.permissions_section || { available: false, counts: { dangerous: 0, special: 0, info: 0 }, rows: [] };
    const dangerRows = (permSection.rows || []).filter((r) => r.state === "dangerous").slice(0, 12);

    const metadataRows = [{ label: "Uploaded Sample", value: job.sample_name }];
    if (job.file_size_bytes !== null && job.file_size_bytes !== undefined) {
      metadataRows.push({ label: "File Size", value: `${Math.max(1, Math.round(job.file_size_bytes / 1024))} KB` });
    }
    metadataRows.push(...(profile.metadata || []));

    let html = `
      <article class="demo-banner">
        <strong>Preview Mode:</strong> ${esc(data.deployment_notice || "")}
      </article>
      <article class="glass report-hero">
        <div class="report-hero-main">
          <p class="report-tag">Analysis Workspace</p>
          <h1>${esc(job.sample_name)}</h1>
          <p class="meta">
            Mode: ${esc(job.preset_label)} | Created: ${esc(job.created_at_text)}
            ${job.started_at_text && job.started_at_text !== "-" ? `| Started: ${esc(job.started_at_text)}` : ""}
            ${job.finished_at_text && job.finished_at_text !== "-" ? `| Finished: ${esc(job.finished_at_text)}` : ""}
            ${job.duration !== null && job.duration !== undefined ? `| Duration: ${esc(job.duration)}s` : ""}
          </p>
          <div class="report-chips">
            <span class="status ${statusBadgeClass}">${esc(job.status)}</span>
            <span>Report: ${esc(job.sample_name)}.report.json (demo)</span>
            ${enableAi ? `<span>AI Report: ${esc(job.sample_name)}.ai.txt (preview)</span>` : ""}
          </div>
        </div>
        <div class="report-hero-actions">
          <a href="index.html" class="btn-secondary">New Analysis</a>
          <a href="jobs.html" class="btn-secondary">Queue Monitor</a>
          ${job.status === "completed" ? `<button class="btn-download-report" onclick="downloadJobReport('${esc(job.id)}', this)" title="Download PDF report">⬇ PDF</button>` : ""}
        </div>
      </article>
    `;

    if (job.status === "queued" || job.status === "running") {
      html += `
        <article class="glass report-stage report-stage-live">
          <div class="progress-note">
            <div class="spinner"></div>
            <span>${job.status === "queued" ? "Your analysis is queued..." : "Analysis is running. Updating automatically..."}</span>
          </div>
        </article>`;
      return html;
    }

    if (aiText) {
      html += `
        <article class="glass report-section">
          <h2>AI Analysis Narrative</h2>
          <pre class="console ai-output">${esc(aiText)}</pre>
        </article>
        <article class="glass report-section" id="attack-journey-section" style="display:none;">
          <h2>⚔ Fraud Attack Journey Graph</h2>
          <p class="meta" style="margin-bottom:1rem;">
            Reconstructed from AI evidence — nodes represent attack stages, edges show the progression.
            Hover a node to see details. Drag to explore.
          </p>
          <div id="attack-graph-container" style="width:100%;height:480px;border-radius:12px;overflow:hidden;background:rgba(0,0,0,0.35);border:1px solid rgba(255,255,255,0.08);"></div>
          <div id="attack-graph-legend" style="display:flex;flex-wrap:wrap;gap:0.6rem;margin-top:1rem;font-size:0.78rem;">
            <span style="display:flex;align-items:center;gap:4px;"><span style="width:12px;height:12px;border-radius:50%;background:#ff4d4d;display:inline-block;"></span>Initial Access</span>
            <span style="display:flex;align-items:center;gap:4px;"><span style="width:12px;height:12px;border-radius:50%;background:#ff9a3c;display:inline-block;"></span>Execution</span>
            <span style="display:flex;align-items:center;gap:4px;"><span style="width:12px;height:12px;border-radius:50%;background:#a64dff;display:inline-block;"></span>Persistence</span>
            <span style="display:flex;align-items:center;gap:4px;"><span style="width:12px;height:12px;border-radius:50%;background:#4d94ff;display:inline-block;"></span>Collection</span>
            <span style="display:flex;align-items:center;gap:4px;"><span style="width:12px;height:12px;border-radius:50%;background:#ff4da6;display:inline-block;"></span>Exfiltration</span>
            <span style="display:flex;align-items:center;gap:4px;"><span style="width:12px;height:12px;border-radius:50%;background:#ff2222;display:inline-block;"></span>Impact</span>
            <span style="display:flex;align-items:center;gap:4px;"><span style="width:12px;height:12px;border-radius:50%;background:#4dff91;display:inline-block;"></span>MITRE Technique</span>
          </div>
          <div id="cy-tooltip" style="display:none;position:fixed;background:rgba(10,10,20,0.95);border:1px solid rgba(255,255,255,0.15);border-radius:8px;padding:10px 14px;font-size:0.82rem;max-width:280px;pointer-events:none;z-index:9999;color:#fff;box-shadow:0 4px 24px rgba(0,0,0,0.5);"></div>
        </article>`;
    }

    if (aiIocs.length) {
      html += `
        <article class="glass report-section">
          <h2>AI Extracted IOCs</h2>
          <div class="signal-grid">
            ${aiIocs
              .filter((i) => i.count > 0)
              .map(
                (ioc) => `
              <section class="signal-card">
                <header><h3>${esc(ioc.kind)}</h3><span>${esc(ioc.count)}</span></header>
                <ul>${(ioc.values || []).map((v) => `<li>${esc(v)}</li>`).join("")}</ul>
              </section>`
              )
              .join("")}
          </div>
        </article>`;
    }

    if (dynLoaded) {
      const hasDyn =
        (dynUi.extracted_urls && dynUi.extracted_urls.length) ||
        (dynUi.frida_hooks && dynUi.frida_hooks.length) ||
        (dynUi.logcat_outputs && dynUi.logcat_outputs.file && dynUi.logcat_outputs.file.length);
      html += `
        <article class="glass report-section">
          <h2>Dynamic Analysis (Behavioral Preview)</h2>
          <div class="signal-grid">
            ${
              dynUi.extracted_urls && dynUi.extracted_urls.length
                ? `<section class="signal-card"><header><h3>Extracted URLs (Memory + Hooks)</h3><span>${dynUi.extracted_urls.length}</span></header><ul>${dynUi.extracted_urls.map((u) => `<li>${esc(u)}</li>`).join("")}</ul></section>`
                : ""
            }
            ${
              dynUi.frida_hooks && dynUi.frida_hooks.length
                ? `<section class="signal-card"><header><h3>🔴 Frida Live Hooks</h3><span>${dynUi.frida_hooks.length}</span></header><ul>${dynUi.frida_hooks.map((h) => `<li style="font-family:monospace;font-size:0.85em;">${esc(h)}</li>`).join("")}</ul></section>`
                : ""
            }
            ${
              dynUi.logcat_outputs && dynUi.logcat_outputs.file && dynUi.logcat_outputs.file.length
                ? `<section class="signal-card"><header><h3>File Activity (Logcat)</h3><span>${dynUi.logcat_outputs.file.length}</span></header><ul>${dynUi.logcat_outputs.file.map((f) => `<li>${esc(f)}</li>`).join("")}</ul></section>`
                : ""
            }
            ${
              dynUi.logcat_outputs && dynUi.logcat_outputs.intent && dynUi.logcat_outputs.intent.length
                ? `<section class="signal-card"><header><h3>Intents (Logcat)</h3><span>${dynUi.logcat_outputs.intent.length}</span></header><ul>${dynUi.logcat_outputs.intent.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></section>`
                : ""
            }
            ${
              !hasDyn
                ? `<section class="signal-card"><header><h3>Dynamic Analysis Preview</h3><span>0</span></header><p style="padding:1rem;opacity:0.7;">No suspicious runtime behaviour detected in baseline behavioral profile.</p></section>`
                : ""
            }
          </div>
        </article>`;
    }

    html += `
      <article class="glass report-section">
        <h2>Threat Score</h2>
        <div style="display:flex;align-items:flex-start;gap:2rem;flex-wrap:wrap;">
          <div style="flex:0 0 auto;display:flex;flex-direction:column;gap:0.5rem;min-width:180px;">
            <div style="font-size:0.72rem;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:rgba(255,255,255,0.45);margin-bottom:2px;">Heuristic Score</div>
            <div style="display:flex;align-items:center;gap:0.75rem;">
              <span style="font-size:2.2rem;font-weight:800;color:${scoreColor};line-height:1;">${rscore}</span>
              <span style="font-size:0.75rem;color:rgba(255,255,255,0.4);font-weight:600;">/100</span>
            </div>
            <div style="background:rgba(255,255,255,0.07);height:8px;border-radius:6px;overflow:hidden;width:180px;">
              <div style="background:${scoreColor};height:100%;width:${rscore}%;border-radius:6px;box-shadow:0 0 8px ${scoreGlow};"></div>
            </div>
            <span style="display:inline-block;padding:4px 14px;border-radius:20px;font-size:0.78rem;font-weight:700;letter-spacing:0.07em;text-transform:uppercase;background:${scoreGlow};color:${scoreColor};border:1px solid ${scoreColor};width:fit-content;">${esc(risklvl)}</span>
            <span style="font-size:0.72rem;font-weight:600;color:rgba(255,255,255,0.55);">
              VT: ${esc(profile.vt_ratio || "API Key Required")}${profile.vt_family ? ` &bull; ${esc(profile.vt_family)}` : ""}
            </span>
          </div>

          <div style="flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:0.5rem;">
            <div style="font-size:0.72rem;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:rgba(255,255,255,0.45);">🤖 DREBIN-215 ML</div>
            <div style="position:relative;width:130px;height:130px;filter:drop-shadow(0 0 14px ${drebGlow});">
              <svg width="130" height="130" viewBox="0 0 130 130" style="transform:rotate(-90deg);">
                <circle cx="65" cy="65" r="54" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="10"/>
                <circle cx="65" cy="65" r="54" fill="none" stroke="${drebColor}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${drebDash} 339" stroke-dashoffset="0"/>
              </svg>
              <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;">
                <span style="font-size:1.8rem;font-weight:800;color:${drebColor};line-height:1;">${drebPct}</span>
                <span style="font-size:0.62rem;font-weight:600;color:rgba(255,255,255,0.45);letter-spacing:0.06em;">%</span>
              </div>
            </div>
            <span style="font-size:0.72rem;font-weight:600;color:${drebColor};">${drebLabel}</span>
          </div>

          <div style="flex:1;min-width:200px;display:flex;flex-direction:column;gap:0.35rem;">
            <div style="font-size:0.72rem;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:rgba(255,255,255,0.45);margin-bottom:4px;">⚠ Dangerous Permissions</div>
            ${
              dangerRows.length
                ? dangerRows
                    .map(
                      (row) => `
                  <div style="display:flex;align-items:center;gap:8px;background:rgba(255,77,77,0.06);padding:5px 10px;border-radius:6px;border-left:3px solid #ff4d4d;">
                    <span style="font-size:0.78rem;font-weight:600;color:rgba(255,255,255,0.85);">${esc(row.name.replace("android.permission.", ""))}</span>
                    <span style="font-size:0.65rem;background:rgba(255,77,77,0.2);color:#ff4d4d;padding:1px 7px;border-radius:10px;font-weight:700;margin-left:auto;">DANGEROUS</span>
                  </div>`
                    )
                    .join("")
                : `<div style="font-size:0.82rem;color:rgba(255,255,255,0.4);padding:0.5rem 0;">No dangerous permissions declared</div>`
            }
            ${(profile.triggered_combinations || [])
              .map(
                (combo) => `
              <div style="background:rgba(255,77,77,0.07);padding:7px 12px;border-radius:8px;border-left:3px solid #ff4d4d;margin-top:4px;">
                <div style="font-size:0.88rem;font-weight:700;color:#ff4d4d;">⚠ ${esc(combo.name)}</div>
                ${combo.desc ? `<div style="font-size:0.75rem;opacity:0.7;margin-top:2px;">${esc(combo.desc)}</div>` : ""}
              </div>`
              )
              .join("")}
          </div>
        </div>
      </article>`;

    html += `<section class="report-main stack">`;

    html += `
      <article class="glass report-section">
        <h2>Metadata</h2>
        <dl class="rail-list">
          ${metadataRows.map((item) => `<div><dt>${esc(item.label)}</dt><dd>${esc(item.value)}</dd></div>`).join("")}
        </dl>
      </article>`;

    const vt = profile.vt_section;
    if (vt && vt.available) {
      html += `
        <article class="glass report-section">
          <h2>VirusTotal File Scan</h2>
          ${
            vt.summary
              ? `<div class="summary-grid">${vt.summary.map((item) => `<article class="metric"><span>${esc(item.label)}</span><strong>${esc(item.value)}</strong></article>`).join("")}</div>`
              : ""
          }
          ${
            vt.detections && vt.detections.length
              ? `<div class="table-wrap"><table class="data-table compact"><thead><tr><th>Engine</th><th>Result</th><th>Category</th><th>Method</th></tr></thead><tbody>${vt.detections
                  .map((r) => `<tr><td>${esc(r.engine)}</td><td>${esc(r.result)}</td><td>${esc(r.category)}</td><td>${esc(r.method)}</td></tr>`)
                  .join("")}</tbody></table></div>`
              : ""
          }
        </article>`;
    }

    if (profile.categories && profile.categories.length) {
      html += `
        <article class="glass report-section">
          <h2>Category Heatmap</h2>
          <div class="heatmap">
            ${profile.categories.map((r) => `<div class="heat-row" style="--score:${Number(r.count || 0)};"><span class="name">${esc(r.name)}</span><span class="value">${esc(r.count)}</span></div>`).join("")}
          </div>
        </article>`;
    }

    if (permSection.available) {
      html += `
        <article class="glass report-section">
          <h2>Android Permissions</h2>
          <div class="summary-grid">
            <article class="metric"><span>Dangerous</span><strong>${permSection.counts.dangerous}</strong></article>
            <article class="metric"><span>Special</span><strong>${permSection.counts.special}</strong></article>
            <article class="metric"><span>Info</span><strong>${permSection.counts.info}</strong></article>
          </div>
          ${
            permSection.rows && permSection.rows.length
              ? `<div class="table-wrap"><table class="data-table compact"><thead><tr><th>Permission</th><th>State</th></tr></thead><tbody>${permSection.rows
                  .map((r) => `<tr><td>${esc(r.name)}</td><td><span class="perm-state ${esc(r.state)}">${esc(r.state_label)}</span></td></tr>`)
                  .join("")}</tbody></table></div>`
              : ""
          }
        </article>`;
    }

    if (profile.mitre_rows && profile.mitre_rows.length) {
      html += `
        <article class="glass report-section">
          <h2>MITRE ATT&CK Mapping</h2>
          <div class="rules-grid">
            ${profile.mitre_rows
              .map(
                (tactic) => `
              <section class="rule-card">
                <header><h3>${esc(tactic.tactic)}</h3><span>${tactic.technique_count} techniques | ${tactic.score} score</span></header>
                <div class="table-wrap"><table class="data-table compact"><thead><tr><th>Technique</th><th>Score</th><th>Matched APIs</th></tr></thead><tbody>
                  ${(tactic.techniques || [])
                    .map((t) => `<tr><td>${esc(t.technique)}</td><td>${esc(t.score)}</td><td>${esc((t.matched_apis || []).join(", ") || "-")}</td></tr>`)
                    .join("")}
                </tbody></table></div>
              </section>`
              )
              .join("")}
          </div>
        </article>`;
    }

    if (profile.interesting_patterns && profile.interesting_patterns.length) {
      html += `
        <article class="glass report-section">
          <h2>Interesting String Patterns</h2>
          <ul class="pattern-list">${profile.interesting_patterns.map((v) => `<li>${esc(v)}</li>`).join("")}</ul>
        </article>`;
    }

    if (profile.matched_rules_rows && profile.matched_rules_rows.length) {
      html += `
        <article class="glass report-section">
          <h2>Matched YARA Rules</h2>
          <div class="rules-grid">
            ${profile.matched_rules_rows
              .map(
                (row) => `
              <section class="rule-card">
                <header><h3>${esc(row.name)}</h3><span>${row.count} hits</span></header>
                <div class="table-wrap"><table class="data-table compact"><thead><tr><th>Offset</th><th>Pattern</th></tr></thead><tbody>
                  ${(row.samples || []).map((s) => `<tr><td>${esc(s.offset || "-")}</td><td>${esc(s.pattern)}</td></tr>`).join("")}
                </tbody></table></div>
              </section>`
              )
              .join("")}
          </div>
        </article>`;
    }

    if ((profile.sections && profile.sections.length) || (profile.extra_panels && profile.extra_panels.length)) {
      html += `
        <article class="glass report-section">
          <h2>Core Findings</h2>
          <div class="signal-grid">
            ${(profile.sections || [])
              .map(
                (sec) => `<section class="signal-card"><header><h3>${esc(sec.title)}</h3><span>${sec.count}</span></header><ul>${(sec.items || []).map((i) => `<li>${esc(i)}</li>`).join("")}</ul></section>`
              )
              .join("")}
            ${(profile.extra_panels || [])
              .map(
                (sec) => `<section class="signal-card muted"><header><h3>${esc(sec.title)}</h3><span>${sec.count}</span></header><ul>${(sec.items || []).map((i) => `<li>${esc(i)}</li>`).join("")}</ul></section>`
              )
              .join("")}
          </div>
        </article>`;
    }

    html += `</section>`;
    return html;
  }

  function initStaticResult() {
    const root = document.getElementById("static-result-root");
    if (!root) return;

    const params = new URLSearchParams(window.location.search);
    const requestedId = params.get("id");
    let lastStatus = null;
    let pollTimer = null;

    function updateView() {
      const jobs = loadJobs();
      const job = (requestedId && jobs.find((j) => j.id === requestedId)) || jobs[0];
      if (!job) {
        root.innerHTML = `<article class="glass"><h2>No Job Found</h2><p class="meta">Return to the Dashboard to launch an analysis.</p><div class="actions"><a href="index.html" class="btn-secondary">Back to Dashboard</a></div></article>`;
        return;
      }

      if (job.status !== lastStatus) {
        root.innerHTML = renderResultMarkup(job);

        if (
          (lastStatus === "queued" || lastStatus === "running") &&
          job.status === "completed" &&
          window.QSNotify &&
          typeof window.QSNotify.analysisFinished === "function"
        ) {
          window.QSNotify.analysisFinished({
            jobId: job.id,
            status: job.status,
            sampleName: job.sample_name,
            jobUrl: `result.html?id=${encodeURIComponent(job.id)}`,
          });
        }
        lastStatus = job.status;

        if (job.status === "completed") {
          if (typeof window.initAttackJourneyGraph === "function") {
            window.initAttackJourneyGraph();
          }
          if (pollTimer) {
            window.clearInterval(pollTimer);
            pollTimer = null;
          }
        }
      }
    }

    updateView();
    if (lastStatus !== "completed") {
      pollTimer = window.setInterval(updateView, 400);
    }
  }

  window.CogniDroidDemo = {
    buildPdfPayload,
    initStaticIndex,
    initStaticJobs,
    initStaticResult,
  };
})();
