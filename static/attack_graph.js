/* CogniDroid — Cytoscape.js Attack Journey Graph Engine
 * Shared by both templates/result.html (Flask) and result.html (Static)
 */
(function () {
  "use strict";

  function initAttackJourneyGraph() {
    if (typeof cytoscape === "undefined") {
      console.warn("[CogniDroid] Cytoscape.js not loaded yet — skipping graph");
      return;
    }

    const aiPre = document.querySelector(".ai-output");
    if (!aiPre) {
      return;
    }
    const aiText = aiPre.textContent || "";

    const section = document.getElementById("attack-journey-section");
    if (section) section.style.display = "";

    const container = document.getElementById("attack-graph-container");
    if (!container) return;

    const mitreRe = /T(\d{4}(?:\.\d{3})?)\s+([A-Za-z][^\n\u2014\u2013-]{3,60})/g;
    const mitreTechs = [];
    let m;
    while ((m = mitreRe.exec(aiText)) !== null) {
      mitreTechs.push({
        id: "T" + m[1],
        name: m[2].trim().replace(/\s*[-\u2014].*/, "").substring(0, 42),
      });
    }

    const evidenceSection = aiText.match(/2[).\s]*KEY EVIDENCE([\s\S]*?)(?=3[).\s]|$)/i);
    const evidenceBullets = [];
    if (evidenceSection) {
      const bullets =
        evidenceSection[1].match(/[-\u2022]\s*(?:\[?CONFIDENCE:\s*\w+\]?\s*)?([^\n]{5,80})/g) || [];
      bullets.slice(0, 3).forEach((b, i) => {
        const clean = b
          .replace(/^[-\u2022]\s*(?:\[?[^\]]*\]\s*)?/, "")
          .trim()
          .substring(0, 45);
        if (clean.length > 4) evidenceBullets.push({ id: "ev" + i, label: clean });
      });
    }

    const lower = aiText.toLowerCase();
    const hasOTP = /otp|two.factor|2fa|sms.intercept|receive.sms|read.sms/.test(lower);
    const hasOverlay = /overlay|phish|fake.ui|fake.screen|type_application/.test(lower);
    const hasC2 = /c2|command.and.control|beacon|callback|exfiltr|http|https|network/.test(lower);
    const hasPersist = /persist|boot|reboot|autostart|receive_boot|background/.test(lower);
    const hasPrivEsc = /root|privilege|device.admin|accessibility|bind_accessibility/.test(lower);
    const hasDEX = /dexclassloader|dynamic.dex|dynamic.class|payload|drop|loader/.test(lower);
    const hasCrypto = /aes|des|cipher|encrypt|decrypt|crypto|base64/.test(lower);
    const hasSpy = /keylog|screenshot|camera|microphone|record|spy|spyware|rat/.test(lower);

    const nodes = [];
    const edges = [];
    let nid = 1;

    function addNode(id, label, type, detail) {
      nodes.push({ data: { id: String(id), label, type, detail: detail || label } });
    }
    function addEdge(src, tgt, label) {
      edges.push({
        data: { id: "e" + src + "x" + tgt, source: String(src), target: String(tgt), label: label || "" },
      });
    }

    addNode(
      nid,
      "Phishing /\nWhatsApp Delivery",
      "initial",
      "Fraudulent APK distributed via WhatsApp, SMS, email or phishing link to victim's device"
    );
    const delivId = nid++;

    addNode(
      nid,
      "APK Installed\non Victim Device",
      "initial",
      "Victim installs APK side-loaded from untrusted source. Requests dangerous permissions on first launch."
    );
    const instId = nid++;
    addEdge(delivId, instId, "User taps link");

    let lastId = instId;

    if (hasDEX) {
      addNode(
        nid,
        "Dynamic Payload\nLoading (DEX)",
        "execution",
        "DexClassLoader / InMemoryDexClassLoader loads a secondary malicious DEX payload at runtime to evade static detection"
      );
      addEdge(lastId, nid, "Runtime exec");
      lastId = nid++;
    }

    if (hasCrypto) {
      addNode(
        nid,
        "Encrypted\nPayload Decryption",
        "execution",
        "AES/DES cipher decrypts embedded payload or C2 communications at runtime to hide malicious content from scanners"
      );
      addEdge(lastId, nid, "Decrypt");
      lastId = nid++;
    }

    if (hasPersist) {
      addNode(
        nid,
        "Boot Persistence\n(RECEIVE_BOOT)",
        "persistence",
        "RECEIVE_BOOT_COMPLETED broadcast receiver ensures the malware auto-restarts on every device reboot"
      );
      addEdge(lastId, nid, "Survives reboot");
      lastId = nid++;
    }

    if (hasPrivEsc) {
      addNode(
        nid,
        "Accessibility\nService Abuse",
        "persistence",
        "BIND_ACCESSIBILITY_SERVICE grants screen reading, gesture injection, UI scraping and tapjacking capabilities"
      );
      addEdge(lastId, nid, "Escalate");
      lastId = nid++;
    }

    if (hasSpy) {
      addNode(
        nid,
        "Device Surveillance\n(Camera/Mic/Screen)",
        "collection",
        "Silent camera, microphone or screen recording used for surveillance and credential capture"
      );
      addEdge(lastId, nid, "Monitor");
      lastId = nid++;
    }

    if (hasOverlay) {
      addNode(
        nid,
        "Overlay Phishing\nScreen",
        "collection",
        "Fake banking login screen rendered on top of legitimate banking apps using SYSTEM_ALERT_WINDOW to steal credentials"
      );
      addEdge(lastId, nid, "Show fake UI");
      lastId = nid++;
    }

    if (hasOTP) {
      addNode(
        nid,
        "OTP / SMS\nInterception",
        "collection",
        "READ_SMS + RECEIVE_SMS intercept one-time passwords before the victim sees them, bypassing 2FA protection"
      );
      addEdge(lastId, nid, "Intercept 2FA");
      lastId = nid++;
    }

    evidenceBullets.forEach((ev) => {
      addNode(nid, ev.label, "collection", ev.label);
      addEdge(lastId, nid, "Evidence");
      nid++;
    });

    if (lastId === instId) {
      addNode(
        nid,
        "Baseline Security\nCheck Passed",
        "collection",
        "No high-risk behavioral chains or dangerous permission escalation patterns identified"
      );
      addEdge(lastId, nid, "Evaluated");
      lastId = nid++;
    }

    if (hasC2) {
      addNode(
        nid,
        "C2 Exfiltration\n(HTTP/HTTPS)",
        "exfiltration",
        "Stolen credentials, OTPs and device identifiers transmitted to attacker Command & Control server over encrypted channel"
      );
      addEdge(lastId, nid, "Send stolen data");
      lastId = nid++;
    }

    mitreTechs.slice(0, 4).forEach((tech) => {
      addNode(nid, tech.id + "\n" + tech.name.substring(0, 28), "mitre", tech.id + " - " + tech.name);
      addEdge(lastId, nid, "Maps to");
      nid++;
    });

    addNode(
      nid,
      /benign/i.test(aiText) ? "Low Risk /\nNo Fraud Impact" : "Unauthorized\nTransaction / ATO",
      /benign/i.test(aiText) ? "mitre" : "impact",
      /benign/i.test(aiText)
        ? "Static & ML checks indicate benign application behavior."
        : "Account Takeover (ATO): Attacker drains victim bank account or performs unauthorized UPI/NEFT/IMPS transactions using stolen credentials and bypassed 2FA"
    );
    addEdge(lastId, nid, /benign/i.test(aiText) ? "Assessment" : "Financial fraud");

    const colorMap = {
      initial: { bg: "#c0392b", border: "#e74c3c" },
      execution: { bg: "#d35400", border: "#e67e22" },
      persistence: { bg: "#7d3c98", border: "#a569bd" },
      collection: { bg: "#1a5276", border: "#2e86c1" },
      exfiltration: { bg: "#922b21", border: "#e91e8c" },
      impact: { bg: "#7b241c", border: "#ff2222" },
      mitre: { bg: "#0b3d0b", border: "#27ae60" },
    };

    const perNodeStyles = nodes.map((n) => {
      const c = colorMap[n.data.type] || colorMap.collection;
      return {
        selector: 'node[id="' + n.data.id + '"]',
        style: { "background-color": c.bg, "border-color": c.border },
      };
    });

    const cy = cytoscape({
      container,
      elements: { nodes, edges },
      style: [
        {
          selector: "node",
          style: {
            label: "data(label)",
            "text-valign": "center",
            "text-halign": "center",
            "font-size": "11px",
            "font-family": "'Segoe UI', Arial, sans-serif",
            "font-weight": "700",
            "text-wrap": "wrap",
            "text-max-width": "115px",
            width: "130px",
            height: "52px",
            shape: "roundrectangle",
            "border-width": "2px",
            color: "#ffffff",
            "text-outline-color": "#000000",
            "text-outline-width": "1.5px",
            "background-color": "#1a5276",
            "border-color": "#2e86c1",
          },
        },
        {
          selector: "node:selected",
          style: { "border-width": "4px", "border-color": "#f1c40f" },
        },
        {
          selector: "edge",
          style: {
            width: 2,
            "line-color": "rgba(200,200,200,0.4)",
            "target-arrow-color": "rgba(200,200,200,0.7)",
            "target-arrow-shape": "triangle",
            "curve-style": "bezier",
            label: "data(label)",
            "font-size": "9px",
            color: "rgba(220,220,220,0.8)",
            "font-family": "Arial, sans-serif",
            "text-rotation": "autorotate",
            "text-margin-y": "-8px",
            "text-outline-color": "#000",
            "text-outline-width": "1px",
          },
        },
        ...perNodeStyles,
      ],
      layout: {
        name: "breadthfirst",
        directed: true,
        padding: 30,
        spacingFactor: 1.6,
        animate: true,
        animationDuration: 600,
        avoidOverlap: true,
      },
      userZoomingEnabled: true,
      userPanningEnabled: true,
      boxSelectionEnabled: false,
    });

    cy.ready(function () {
      cy.fit(undefined, 30);
    });

    const tooltip = document.getElementById("cy-tooltip");
    if (tooltip) {
      cy.on("mouseover", "node", function (evt) {
        tooltip.textContent = evt.target.data("detail") || evt.target.data("label");
        tooltip.style.display = "block";
      });
      cy.on("mousemove", "node", function (evt) {
        tooltip.style.left = evt.originalEvent.clientX + 16 + "px";
        tooltip.style.top = evt.originalEvent.clientY + 14 + "px";
      });
      cy.on("mouseout", "node", function () {
        tooltip.style.display = "none";
      });
    }
  }

  window.initAttackJourneyGraph = initAttackJourneyGraph;
  if (!window.COGNIDROID_STATIC) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initAttackJourneyGraph);
    } else {
      initAttackJourneyGraph();
    }
  }
})();
