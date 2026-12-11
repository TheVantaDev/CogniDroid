/* CogniDroid Shared Hardcoded Demo Profiles & Sample Jobs
 * Used by both the Static Website (GitHub Pages / Netlify / local file)
 * and the lightweight Python Flask backend (app.py).
 */
window.COGNIDROID_DEMO = {
  "max_upload_mb": 100,
  "deployment_notice": "Deployed Preview Mode: Web UI, File Selection & Static Report Engine active. Live VirusTotal API, LLM AI generation (--ai), and Android Emulator / Frida sandbox require external API keys & host infrastructure.",
  "presets": {
    "analyze": {
      "label": "Full Static + ML Scan",
      "description": "APK manifest, permissions, YARA rules, MITRE ATT&CK mapping & DREBIN-215 ML scoring."
    },
    "mitre": {
      "label": "MITRE ATT&CK Mapping",
      "description": "Map Android API calls and receivers to Mobile ATT&CK tactics and techniques."
    },
    "yara": {
      "label": "YARA Threat Hunt",
      "description": "Pattern matching against mobile banking trojan, OTP hijacker, and spyware signatures."
    },
    "dynamic": {
      "label": "Behavioral Sandbox (Preview)",
      "description": "Pre-captured runtime Frida hooks, extracted URLs & logcat preview (live emulator requires API/sandbox host)."
    }
  },
  "sample_jobs": [
    {
      "id": "demo-sbi-kyc",
      "sample_name": "SBI_Reward_KYC_v2.apk",
      "preset": "analyze",
      "enable_ai": true,
      "profile_key": "banking_trojan",
      "created_at_text": "2026-12-11 11:20:14",
      "started_at_text": "2026-12-11 11:20:15",
      "finished_at_text": "2026-12-11 11:20:18",
      "duration": 3,
      "status": "completed"
    },
    {
      "id": "demo-wa-spy",
      "sample_name": "WhatsApp_Mod_Spy.apk",
      "preset": "dynamic",
      "enable_ai": true,
      "profile_key": "spyware_rat",
      "created_at_text": "2026-12-11 11:32:40",
      "started_at_text": "2026-12-11 11:32:41",
      "finished_at_text": "2026-12-11 11:32:45",
      "duration": 4,
      "status": "completed"
    },
    {
      "id": "demo-notes-clean",
      "sample_name": "SimpleNotes_v1.4.apk",
      "preset": "analyze",
      "enable_ai": true,
      "profile_key": "benign_clean",
      "created_at_text": "2026-12-11 11:45:02",
      "started_at_text": "2026-12-11 11:45:03",
      "finished_at_text": "2026-12-11 11:45:05",
      "duration": 2,
      "status": "completed"
    }
  ],
  "profiles": {
    "banking_trojan": {
      "app_name": "KYC Reward Portal",
      "package_name": "com.secure.update.kycverify",
      "risk_score": 88,
      "risk_label": "CRITICAL",
      "drebin_score": 92,
      "drebin_probability": 0.924,
      "vt_ratio": "API Key Required",
      "vt_family": "Android.Trojan.Banker.Anubis",
      "triggered_combinations": [
        {
          "name": "OTP Interception & Silent Exfiltration",
          "desc": "Combines READ_SMS, RECEIVE_SMS, SEND_SMS, and outbound HTTPS C2 callbacks to hijack 2FA codes."
        },
        {
          "name": "Overlay Phishing + Accessibility Abuse",
          "desc": "SYSTEM_ALERT_WINDOW paired with BIND_ACCESSIBILITY_SERVICE enables fake banking screens and automated gesture injection."
        }
      ],
      "triggered_rules": [
        {
          "name": "Android_Banking_OTP_Stealer",
          "desc": "Reads incoming SMS PDUs and forwards OTP tokens via background HTTPS requests.",
          "weight": 15
        },
        {
          "name": "Android_Accessibility_Overlay_Phish",
          "desc": "Monitors foreground banking packages and draws TYPE_APPLICATION_OVERLAY credential prompts.",
          "weight": 14
        },
        {
          "name": "DexClassLoader_Dynamic_Dropper",
          "desc": "Decrypts AES-protected secondary DEX payload and loads it via InMemoryDexClassLoader.",
          "weight": 12
        },
        {
          "name": "Boot_Persistence_Receiver",
          "desc": "Registers high-priority RECEIVE_BOOT_COMPLETED receiver to restart surveillance service after reboot.",
          "weight": 8
        }
      ],
      "metadata": [
        { "label": "App Name", "value": "KYC Reward Portal" },
        { "label": "Package Name", "value": "com.secure.update.kycverify" },
        { "label": "Version", "value": "2.4.1 (build 241)" },
        { "label": "Min / Target SDK", "value": "API 23 / API 33" },
        { "label": "Signing Cert (SHA-256)", "value": "a94f3c8e...7d21b04e (Self-Signed Debug Key)" },
        { "label": "Analysis Engine", "value": "CogniDroid Static Preview (API Keys Not Configured)" }
      ],
      "vt_section": {
        "available": true,
        "error": null,
        "summary": [
          { "label": "VT Lookup Status", "value": "API Key Required" },
          { "label": "Local Heuristic Fallback", "value": "88 / 100 (CRITICAL)" },
          { "label": "DREBIN-215 ML Confidence", "value": "92.4%" },
          { "label": "Threat Family (Signature)", "value": "Banker.Anubis" }
        ],
        "threat_categories": [
          { "value": "Banking Trojan (Preview Match)", "count": 4 },
          { "value": "OTP / SMS Hijacker", "count": 3 }
        ],
        "threat_names": [
          { "value": "Android.Trojan.Banker.Anubis", "count": 1 }
        ],
        "detections": [
          {
            "engine": "VirusTotal Live API",
            "result": "Pending API Key Configuration",
            "category": "notice",
            "method": "Requires VT_API_KEY in full backend deployment"
          },
          {
            "engine": "CogniDroid YARA Engine (Local)",
            "result": "Android_Banking_OTP_Stealer",
            "category": "malicious",
            "method": "static-signature"
          },
          {
            "engine": "DREBIN-215 ML Classifier",
            "result": "Malware (p=0.924)",
            "category": "malicious",
            "method": "ml-feature-vector"
          }
        ]
      },
      "categories": [
        { "name": "SMS & Telephony Intercept", "count": 14 },
        { "name": "Network & C2 Exfiltration", "count": 11 },
        { "name": "Accessibility & Overlay Abuse", "count": 9 },
        { "name": "Dynamic Code Loading", "count": 7 },
        { "name": "Obfuscation & Crypto", "count": 6 },
        { "name": "Persistence Mechanisms", "count": 5 }
      ],
      "permissions": [
        { "android.permission.READ_SMS": "dangerous" },
        { "android.permission.RECEIVE_SMS": "dangerous" },
        { "android.permission.SEND_SMS": "dangerous" },
        { "android.permission.READ_CONTACTS": "dangerous" },
        { "android.permission.SYSTEM_ALERT_WINDOW": "special" },
        { "android.permission.BIND_ACCESSIBILITY_SERVICE": "special" },
        { "android.permission.REQUEST_INSTALL_PACKAGES": "special" },
        { "android.permission.RECEIVE_BOOT_COMPLETED": "info" },
        { "android.permission.INTERNET": "info" },
        { "android.permission.ACCESS_NETWORK_STATE": "info" }
      ],
      "permissions_section": {
        "available": true,
        "counts": { "dangerous": 4, "special": 3, "info": 3 },
        "rows": [
          { "name": "android.permission.READ_SMS", "state": "dangerous", "state_label": "DANGEROUS" },
          { "name": "android.permission.RECEIVE_SMS", "state": "dangerous", "state_label": "DANGEROUS" },
          { "name": "android.permission.SEND_SMS", "state": "dangerous", "state_label": "DANGEROUS" },
          { "name": "android.permission.READ_CONTACTS", "state": "dangerous", "state_label": "DANGEROUS" },
          { "name": "android.permission.SYSTEM_ALERT_WINDOW", "state": "special", "state_label": "SPECIAL" },
          { "name": "android.permission.BIND_ACCESSIBILITY_SERVICE", "state": "special", "state_label": "SPECIAL" },
          { "name": "android.permission.REQUEST_INSTALL_PACKAGES", "state": "special", "state_label": "SPECIAL" },
          { "name": "android.permission.RECEIVE_BOOT_COMPLETED", "state": "info", "state_label": "NORMAL" },
          { "name": "android.permission.INTERNET", "state": "info", "state_label": "NORMAL" },
          { "name": "android.permission.ACCESS_NETWORK_STATE", "state": "info", "state_label": "NORMAL" }
        ]
      },
      "mitre_rows": [
        {
          "tactic": "Collection",
          "technique_count": 2,
          "score": 92,
          "techniques": [
            {
              "technique": "T1412 Capture SMS Messages",
              "score": 95,
              "matched_apis": ["SmsMessage.createFromPdu", "Telephony.Sms.Inbox", "abortBroadcast"]
            },
            {
              "technique": "T1411 Input Prompt (Overlay Phishing)",
              "score": 88,
              "matched_apis": ["WindowManager.addView", "TYPE_APPLICATION_OVERLAY"]
            }
          ]
        },
        {
          "tactic": "Persistence",
          "technique_count": 1,
          "score": 80,
          "techniques": [
            {
              "technique": "T1402 Broadcast Receivers",
              "score": 80,
              "matched_apis": ["RECEIVE_BOOT_COMPLETED", "AlarmManager.setRepeating"]
            }
          ]
        },
        {
          "tactic": "Command and Control",
          "technique_count": 1,
          "score": 85,
          "techniques": [
            {
              "technique": "T1437 Standard Application Layer Protocol",
              "score": 85,
              "matched_apis": ["OkHttpClient.newCall", "HttpURLConnection.getOutputStream"]
            }
          ]
        }
      ],
      "interesting_patterns": [
        "https://kyc-verify-cdn[.]top/api/v2/otp",
        "http://185.220.101[.]44:8080/gate.php",
        "AES/CBC/PKCS5Padding hardcoded key bytes detected",
        "Dalvik DexClassLoader targeting /data/user/0/.../payload.dex",
        "Targets packages: com.sbi.lotusintouch, com.csam.icici.bank.imobile, com.axis.mobile"
      ],
      "source_pattern_rows": [
        {
          "file_name": "com/secure/update/SmsInterceptorReceiver.smali",
          "pattern_count": 4,
          "categories": ["SMS Intercept", "Broadcast Hijack"],
          "patterns": [
            "android/telephony/SmsMessage;->createFromPdu([B)",
            "android/content/BroadcastReceiver;->abortBroadcast()V",
            "getOriginatingAddress()Ljava/lang/String;",
            "OkHttpClient->newCall(Request)"
          ]
        },
        {
          "file_name": "com/secure/update/OverlayAccessibilityService.smali",
          "pattern_count": 3,
          "categories": ["Accessibility Abuse", "Overlay Phish"],
          "patterns": [
            "AccessibilityEvent;->getPackageName()Ljava/lang/CharSequence;",
            "WindowManager$LayoutParams;->TYPE_APPLICATION_OVERLAY",
            "AccessibilityNodeInfo;->performAction(I)"
          ]
        }
      ],
      "matched_rules_rows": [
        {
          "name": "Android_Banking_OTP_Stealer",
          "count": 3,
          "samples": [
            { "offset": "0x0041A2", "pattern": "SmsMessage.createFromPdu" },
            { "offset": "0x0041F8", "pattern": "abortBroadcast" },
            { "offset": "0x0089C0", "pattern": "/api/v2/otp" }
          ]
        },
        {
          "name": "Android_Accessibility_Overlay_Phish",
          "count": 2,
          "samples": [
            { "offset": "0x01120C", "pattern": "BIND_ACCESSIBILITY_SERVICE" },
            { "offset": "0x01148A", "pattern": "TYPE_APPLICATION_OVERLAY" }
          ]
        },
        {
          "name": "DexClassLoader_Dynamic_Dropper",
          "count": 2,
          "samples": [
            { "offset": "0x022040", "pattern": "Ldalvik/system/DexClassLoader;" },
            { "offset": "0x022110", "pattern": "AES/CBC/PKCS5Padding" }
          ]
        }
      ],
      "sections": [
        {
          "title": "Suspicious API Calls",
          "count": 6,
          "items": [
            "android.telephony.SmsManager.sendTextMessage",
            "android.telephony.SmsMessage.createFromPdu",
            "dalvik.system.DexClassLoader.<init>",
            "android.view.WindowManager.addView",
            "android.accessibilityservice.AccessibilityService.onAccessibilityEvent",
            "javax.crypto.Cipher.doFinal"
          ]
        },
        {
          "title": "Targeted Banking Apps",
          "count": 4,
          "items": [
            "com.sbi.lotusintouch (YONO SBI)",
            "com.csam.icici.bank.imobile (iMobile Pay)",
            "com.axis.mobile (Axis Mobile)",
            "com.phonepe.app (PhonePe UPI)"
          ]
        }
      ],
      "extra_panels": [
        {
          "title": "Deployment Notice",
          "count": 3,
          "items": [
            "VirusTotal Live Lookup: Requires VT_API_KEY",
            "Live LLM Narrative (--ai): Requires GEMINI_API_KEY / OPENAI_API_KEY",
            "Live Frida Dynamic Sandbox: Requires Android Emulator / ADB Host"
          ]
        }
      ],
      "dyn_ui": {
        "extracted_urls": [
          "https://kyc-verify-cdn[.]top/api/v2/otp",
          "http://185.220.101[.]44:8080/gate.php",
          "https://kyc-verify-cdn[.]top/inject/sbi_login.html"
        ],
        "frida_hooks": [
          "[HOOK] Cipher.doFinal(AES/CBC/PKCS5Padding) -> decrypted 'payload_stage2.dex' (48.2 KB)",
          "[HOOK] DexClassLoader.<init>('/data/user/0/com.secure.update.kycverify/cache/payload_stage2.dex')",
          "[HOOK] SmsMessage.getMessageBody() -> captured 'Your OTP is 492817 for INR 24,500'",
          "[HOOK] OkHttpClient.enqueue() -> POST https://kyc-verify-cdn[.]top/api/v2/otp"
        ],
        "logcat_outputs": {
          "file": [
            "W/DexLoader: Extracting encrypted asset res/raw/cfg_bin.dat -> cache/payload_stage2.dex",
            "I/KYCService: Writing device fingerprint to /files/.dev_id"
          ],
          "intent": [
            "START u0 {act=android.intent.action.MAIN cat=[android.intent.category.LAUNCHER]}",
            "BROADCAST android.provider.Telephony.SMS_RECEIVED (priority=999)",
            "BIND android.accessibilityservice.AccessibilityService"
          ]
        }
      },
      "ai_output": "VERDICT: MALICIOUS\n\n1) OVERALL ASSESSMENT\nThis APK exhibits classic Android banking trojan and OTP hijacking behavior consistent with Anubis/Cerberus-style fraud malware. Static manifest inspection, DREBIN-215 ML scoring (92.4%), and YARA signatures confirm high-confidence credential theft and 2FA interception capabilities. (Note: Rendered from CogniDroid pre-computed preview profile; live LLM synthesis activates when an API key is supplied.)\n\n2) KEY EVIDENCE\n- [CONFIDENCE: HIGH] Requests READ_SMS, RECEIVE_SMS, and SEND_SMS alongside abortBroadcast() to silently intercept banking OTP messages.\n- [CONFIDENCE: HIGH] Abuses BIND_ACCESSIBILITY_SERVICE and SYSTEM_ALERT_WINDOW to display fake overlay phishing screens over Indian banking and UPI apps.\n- [CONFIDENCE: HIGH] Uses AES decryption and DexClassLoader at runtime to unpack secondary malicious payloads and evade static AV.\n- [CONFIDENCE: MEDIUM] Communicates with hardcoded C2 endpoints over HTTPS/HTTP for stolen OTP and credential exfiltration.\n\n3) MITRE ATT&CK TECHNIQUES\n- T1412 Capture SMS Messages — Intercepts incoming 2FA OTPs before user visibility\n- T1411 Input Prompt — Renders overlay phishing WebViews over legitimate banking apps\n- T1402 Broadcast Receivers — Uses RECEIVE_BOOT_COMPLETED to maintain device persistence\n- T1437 Standard Application Layer Protocol — Exfiltrates stolen credentials to C2 server\n\n4) RECOMMENDATIONS\n- Block installation immediately and quarantine the APK artifact.\n- Revoke Accessibility Service permissions and reset mobile banking PINs/passwords if installed on a test device.\n- Block C2 domain kyc-verify-cdn[.]top and IP 185.220.101[.]44 at network egress.",
      "ai_iocs": [
        {
          "kind": "C2 URLs & Domains",
          "count": 2,
          "values": ["https://kyc-verify-cdn[.]top/api/v2/otp", "kyc-verify-cdn[.]top"]
        },
        {
          "kind": "IPv4 Indicators",
          "count": 1,
          "values": ["185.220.101[.]44:8080"]
        },
        {
          "kind": "Target Packages",
          "count": 3,
          "values": ["com.sbi.lotusintouch", "com.csam.icici.bank.imobile", "com.axis.mobile"]
        }
      ]
    },
    "spyware_rat": {
      "app_name": "System Sync Helper",
      "package_name": "com.mod.messenger.syncservice",
      "risk_score": 81,
      "risk_label": "HIGH",
      "drebin_score": 86,
      "drebin_probability": 0.861,
      "vt_ratio": "API Key Required",
      "vt_family": "Android.Spyware.AhMyth",
      "triggered_combinations": [
        {
          "name": "Covert Audio & Camera Surveillance",
          "desc": "RECORD_AUDIO and CAMERA combined with FOREGROUND_SERVICE enables silent remote recording."
        },
        {
          "name": "Location & Call Log Exfiltration",
          "desc": "ACCESS_FINE_LOCATION + READ_CALL_LOG + READ_CONTACTS exfiltrates victim PII to external socket."
        }
      ],
      "triggered_rules": [
        {
          "name": "Android_Spyware_Mic_Cam_Capture",
          "desc": "Invokes MediaRecorder and Camera2 APIs from a background service without visible UI.",
          "weight": 13
        },
        {
          "name": "Android_CallLog_Contact_Harvester",
          "desc": "Queries CallLog.Calls and ContactsContract content providers on periodic timer.",
          "weight": 11
        },
        {
          "name": "Boot_Persistence_Receiver",
          "desc": "Auto-starts surveillance daemon on RECEIVE_BOOT_COMPLETED.",
          "weight": 8
        }
      ],
      "metadata": [
        { "label": "App Name", "value": "System Sync Helper" },
        { "label": "Package Name", "value": "com.mod.messenger.syncservice" },
        { "label": "Version", "value": "1.9.0" },
        { "label": "Min / Target SDK", "value": "API 21 / API 31" },
        { "label": "Signing Cert (SHA-256)", "value": "4b19e72a...993c110f (Unsigned/Testkey)" },
        { "label": "Analysis Engine", "value": "CogniDroid Static Preview (API Keys Not Configured)" }
      ],
      "vt_section": {
        "available": true,
        "error": null,
        "summary": [
          { "label": "VT Lookup Status", "value": "API Key Required" },
          { "label": "Local Heuristic Fallback", "value": "81 / 100 (HIGH)" },
          { "label": "DREBIN-215 ML Confidence", "value": "86.1%" },
          { "label": "Threat Family (Signature)", "value": "Spyware.AhMyth" }
        ],
        "threat_categories": [
          { "value": "Remote Access Trojan / Spyware", "count": 3 }
        ],
        "threat_names": [
          { "value": "Android.Spyware.AhMyth", "count": 1 }
        ],
        "detections": [
          {
            "engine": "VirusTotal Live API",
            "result": "Pending API Key Configuration",
            "category": "notice",
            "method": "Requires VT_API_KEY in full backend deployment"
          },
          {
            "engine": "CogniDroid YARA Engine (Local)",
            "result": "Android_Spyware_Mic_Cam_Capture",
            "category": "malicious",
            "method": "static-signature"
          }
        ]
      },
      "categories": [
        { "name": "Camera & Microphone Surveillance", "count": 12 },
        { "name": "Location & PII Harvesting", "count": 10 },
        { "name": "Network & Socket C2", "count": 8 },
        { "name": "Persistence Mechanisms", "count": 5 }
      ],
      "permissions": [
        { "android.permission.RECORD_AUDIO": "dangerous" },
        { "android.permission.CAMERA": "dangerous" },
        { "android.permission.ACCESS_FINE_LOCATION": "dangerous" },
        { "android.permission.READ_CALL_LOG": "dangerous" },
        { "android.permission.READ_CONTACTS": "dangerous" },
        { "android.permission.RECEIVE_BOOT_COMPLETED": "info" },
        { "android.permission.INTERNET": "info" }
      ],
      "permissions_section": {
        "available": true,
        "counts": { "dangerous": 5, "special": 0, "info": 2 },
        "rows": [
          { "name": "android.permission.RECORD_AUDIO", "state": "dangerous", "state_label": "DANGEROUS" },
          { "name": "android.permission.CAMERA", "state": "dangerous", "state_label": "DANGEROUS" },
          { "name": "android.permission.ACCESS_FINE_LOCATION", "state": "dangerous", "state_label": "DANGEROUS" },
          { "name": "android.permission.READ_CALL_LOG", "state": "dangerous", "state_label": "DANGEROUS" },
          { "name": "android.permission.READ_CONTACTS", "state": "dangerous", "state_label": "DANGEROUS" },
          { "name": "android.permission.RECEIVE_BOOT_COMPLETED", "state": "info", "state_label": "NORMAL" },
          { "name": "android.permission.INTERNET", "state": "info", "state_label": "NORMAL" }
        ]
      },
      "mitre_rows": [
        {
          "tactic": "Collection",
          "technique_count": 3,
          "score": 88,
          "techniques": [
            { "technique": "T1429 Audio Capture", "score": 90, "matched_apis": ["MediaRecorder.setAudioSource", "AudioRecord.startRecording"] },
            { "technique": "T1512 Video Capture", "score": 85, "matched_apis": ["CameraManager.openCamera"] },
            { "technique": "T1430 Location Tracking", "score": 84, "matched_apis": ["LocationManager.requestLocationUpdates"] }
          ]
        },
        {
          "tactic": "Command and Control",
          "technique_count": 1,
          "score": 78,
          "techniques": [
            { "technique": "T1437 Standard Application Layer Protocol", "score": 78, "matched_apis": ["io.socket.client.Socket"] }
          ]
        }
      ],
      "interesting_patterns": [
        "http://45.134.26[.]19:42474 (Socket.IO RAT C2)",
        "content://call_log/calls",
        "MediaRecorder.AudioSource.MIC"
      ],
      "source_pattern_rows": [
        {
          "file_name": "com/mod/messenger/MicRecorderService.smali",
          "pattern_count": 3,
          "categories": ["Audio Surveillance"],
          "patterns": ["MediaRecorder->setAudioSource(1)", "MediaRecorder->start()", "Socket->emit('audio_chunk')"]
        }
      ],
      "matched_rules_rows": [
        {
          "name": "Android_Spyware_Mic_Cam_Capture",
          "count": 2,
          "samples": [
            { "offset": "0x008A10", "pattern": "MediaRecorder.setAudioSource" },
            { "offset": "0x009114", "pattern": "CameraManager.openCamera" }
          ]
        }
      ],
      "sections": [
        {
          "title": "Surveillance Capabilities",
          "count": 4,
          "items": ["Background Microphone Recording", "Silent Front/Back Camera Snapshot", "GPS Coordinate Tracking", "Call Log & Contact Dump"]
        }
      ],
      "extra_panels": [
        {
          "title": "Deployment Notice",
          "count": 3,
          "items": [
            "VirusTotal Live Lookup: Requires VT_API_KEY",
            "Live LLM Narrative (--ai): Requires GEMINI_API_KEY / OPENAI_API_KEY",
            "Live Frida Dynamic Sandbox: Requires Android Emulator / ADB Host"
          ]
        }
      ],
      "dyn_ui": {
        "extracted_urls": ["http://45.134.26[.]19:42474/socket.io/"],
        "frida_hooks": [
          "[HOOK] MediaRecorder.start() -> recording ambient audio to /cache/.rec_01.3gp",
          "[HOOK] LocationManager.getLastKnownLocation() -> 19.0760, 72.8777",
          "[HOOK] Socket.emit('device_beacon') -> 45.134.26[.]19:42474"
        ],
        "logcat_outputs": {
          "file": ["I/SyncHelper: Buffered 142 contact entries to /files/c_dump.json"],
          "intent": ["START Service com.mod.messenger.SurveillanceService"]
        }
      },
      "ai_output": "VERDICT: MALICIOUS\n\n1) OVERALL ASSESSMENT\nThis sample behaves as a full-featured Android Remote Access Trojan (RAT) and spyware utility masquerading as a modded messaging helper. Static indicators and DREBIN-215 ML scoring (86.1%) confirm covert audio/camera surveillance and PII exfiltration.\n\n2) KEY EVIDENCE\n- [CONFIDENCE: HIGH] Requests RECORD_AUDIO, CAMERA, ACCESS_FINE_LOCATION, and READ_CALL_LOG without legitimate foreground prompts.\n- [CONFIDENCE: HIGH] Uses Socket.IO C2 channel to stream captured microphone audio and GPS coordinates.\n- [CONFIDENCE: MEDIUM] Registers boot persistence receiver to keep spyware running across device restarts.\n\n3) MITRE ATT&CK TECHNIQUES\n- T1429 Audio Capture — Records microphone audio in background service\n- T1512 Video Capture — Captures silent camera frames\n- T1430 Location Tracking — Polls fine GPS location updates\n- T1437 Standard Application Layer Protocol — Beacons to Socket.IO C2\n\n4) RECOMMENDATIONS\n- Uninstall sample immediately and block 45.134.26[.]19:42474.\n- Audit device app permissions for hidden background services.",
      "ai_iocs": [
        { "kind": "C2 Socket Endpoint", "count": 1, "values": ["http://45.134.26[.]19:42474"] }
      ]
    },
    "adware_suspicious": {
      "app_name": "Pro Unlock Mod",
      "package_name": "com.repack.modapp.unlock",
      "risk_score": 54,
      "risk_label": "MEDIUM",
      "drebin_score": 58,
      "drebin_probability": 0.582,
      "vt_ratio": "API Key Required",
      "vt_family": "Android.Adware.HiddenAds",
      "triggered_combinations": [
        {
          "name": "Aggressive Ad-Overlay & Boot Autostart",
          "desc": "SYSTEM_ALERT_WINDOW paired with RECEIVE_BOOT_COMPLETED triggers out-of-app popups."
        }
      ],
      "triggered_rules": [
        {
          "name": "Android_Adware_Overlay_Popup",
          "desc": "Displays fullscreen WebView advertisements outside the host application.",
          "weight": 8
        },
        {
          "name": "Base64_Obfuscated_Endpoints",
          "desc": "Contains Base64-encoded tracking and ad-network configuration URLs.",
          "weight": 6
        }
      ],
      "metadata": [
        { "label": "App Name", "value": "Pro Unlock Mod" },
        { "label": "Package Name", "value": "com.repack.modapp.unlock" },
        { "label": "Version", "value": "3.1.0-mod" },
        { "label": "Min / Target SDK", "value": "API 24 / API 32" },
        { "label": "Analysis Engine", "value": "CogniDroid Static Preview (API Keys Not Configured)" }
      ],
      "vt_section": {
        "available": true,
        "error": null,
        "summary": [
          { "label": "VT Lookup Status", "value": "API Key Required" },
          { "label": "Local Heuristic Fallback", "value": "54 / 100 (MEDIUM)" },
          { "label": "DREBIN-215 ML Confidence", "value": "58.2%" }
        ],
        "threat_categories": [{ "value": "Adware / Repackaged App", "count": 2 }],
        "threat_names": [],
        "detections": [
          {
            "engine": "VirusTotal Live API",
            "result": "Pending API Key Configuration",
            "category": "notice",
            "method": "Requires VT_API_KEY in full backend deployment"
          }
        ]
      },
      "categories": [
        { "name": "Overlay & Ad SDKs", "count": 8 },
        { "name": "Obfuscation / Base64", "count": 5 },
        { "name": "Persistence", "count": 3 }
      ],
      "permissions": [
        { "android.permission.SYSTEM_ALERT_WINDOW": "special" },
        { "android.permission.GET_ACCOUNTS": "dangerous" },
        { "android.permission.RECEIVE_BOOT_COMPLETED": "info" },
        { "android.permission.INTERNET": "info" },
        { "android.permission.ACCESS_NETWORK_STATE": "info" }
      ],
      "permissions_section": {
        "available": true,
        "counts": { "dangerous": 1, "special": 1, "info": 3 },
        "rows": [
          { "name": "android.permission.GET_ACCOUNTS", "state": "dangerous", "state_label": "DANGEROUS" },
          { "name": "android.permission.SYSTEM_ALERT_WINDOW", "state": "special", "state_label": "SPECIAL" },
          { "name": "android.permission.RECEIVE_BOOT_COMPLETED", "state": "info", "state_label": "NORMAL" },
          { "name": "android.permission.INTERNET", "state": "info", "state_label": "NORMAL" },
          { "name": "android.permission.ACCESS_NETWORK_STATE", "state": "info", "state_label": "NORMAL" }
        ]
      },
      "mitre_rows": [
        {
          "tactic": "Persistence",
          "technique_count": 1,
          "score": 55,
          "techniques": [
            { "technique": "T1402 Broadcast Receivers", "score": 55, "matched_apis": ["RECEIVE_BOOT_COMPLETED"] }
          ]
        },
        {
          "tactic": "Collection",
          "technique_count": 1,
          "score": 50,
          "techniques": [
            { "technique": "T1409 Stored Application Data", "score": 50, "matched_apis": ["AccountManager.getAccounts"] }
          ]
        }
      ],
      "interesting_patterns": [
        "https://ads-tracker-push[.]biz/sdk/init",
        "Base64 encoded payload config in assets/ad_cfg.txt"
      ],
      "source_pattern_rows": [],
      "matched_rules_rows": [
        {
          "name": "Android_Adware_Overlay_Popup",
          "count": 2,
          "samples": [
            { "offset": "0x003100", "pattern": "SYSTEM_ALERT_WINDOW" },
            { "offset": "0x003492", "pattern": "ads-tracker-push" }
          ]
        }
      ],
      "sections": [
        {
          "title": "Repackaging Indicators",
          "count": 2,
          "items": ["Third-party ad SDK injected into modified APK", "Displays background overlay popups"]
        }
      ],
      "extra_panels": [],
      "dyn_ui": {
        "extracted_urls": ["https://ads-tracker-push[.]biz/sdk/init"],
        "frida_hooks": ["[HOOK] WebView.loadUrl('https://ads-tracker-push[.]biz/offer')"],
        "logcat_outputs": {
          "file": [],
          "intent": ["BROADCAST android.intent.action.BOOT_COMPLETED"]
        }
      },
      "ai_output": "VERDICT: SUSPICIOUS\n\n1) OVERALL ASSESSMENT\nThis repackaged application contains aggressive adware libraries and Base64-obfuscated tracker endpoints. While no direct SMS/banking theft primitives were identified, it exhibits intrusive overlay behavior and boot persistence.\n\n2) KEY EVIDENCE\n- [CONFIDENCE: HIGH] Requests SYSTEM_ALERT_WINDOW to render popups outside the app boundary.\n- [CONFIDENCE: MEDIUM] Decodes Base64 ad-network URLs at startup.\n\n3) MITRE ATT&CK TECHNIQUES\n- T1402 Broadcast Receivers — Restarts ad service on device boot\n- T1409 Stored Application Data — Enumerates device account identifiers\n\n4) RECOMMENDATIONS\n- Avoid side-loading modified APKs; prefer official Play Store releases.",
      "ai_iocs": [
        { "kind": "Adware Tracking URLs", "count": 1, "values": ["https://ads-tracker-push[.]biz/sdk/init"] }
      ]
    },
    "benign_clean": {
      "app_name": "SimpleNotes Utility",
      "package_name": "org.foss.simplenotes",
      "risk_score": 12,
      "risk_label": "LOW",
      "drebin_score": 8,
      "drebin_probability": 0.084,
      "vt_ratio": "API Key Required",
      "vt_family": "",
      "triggered_combinations": [],
      "triggered_rules": [],
      "metadata": [
        { "label": "App Name", "value": "SimpleNotes Utility" },
        { "label": "Package Name", "value": "org.foss.simplenotes" },
        { "label": "Version", "value": "1.4.2" },
        { "label": "Min / Target SDK", "value": "API 26 / API 34" },
        { "label": "Analysis Engine", "value": "CogniDroid Static Preview (API Keys Not Configured)" }
      ],
      "vt_section": {
        "available": true,
        "error": null,
        "summary": [
          { "label": "VT Lookup Status", "value": "API Key Required" },
          { "label": "Local Heuristic Fallback", "value": "12 / 100 (LOW)" },
          { "label": "DREBIN-215 ML Confidence", "value": "8.4% (Benign)" }
        ],
        "threat_categories": [],
        "threat_names": [],
        "detections": [
          {
            "engine": "VirusTotal Live API",
            "result": "Pending API Key Configuration",
            "category": "notice",
            "method": "Requires VT_API_KEY in full backend deployment"
          }
        ]
      },
      "categories": [
        { "name": "Standard Storage & UI APIs", "count": 3 }
      ],
      "permissions": [
        { "android.permission.INTERNET": "info" },
        { "android.permission.ACCESS_NETWORK_STATE": "info" },
        { "android.permission.VIBRATE": "info" }
      ],
      "permissions_section": {
        "available": true,
        "counts": { "dangerous": 0, "special": 0, "info": 3 },
        "rows": [
          { "name": "android.permission.INTERNET", "state": "info", "state_label": "NORMAL" },
          { "name": "android.permission.ACCESS_NETWORK_STATE", "state": "info", "state_label": "NORMAL" },
          { "name": "android.permission.VIBRATE", "state": "info", "state_label": "NORMAL" }
        ]
      },
      "mitre_rows": [],
      "interesting_patterns": [],
      "source_pattern_rows": [],
      "matched_rules_rows": [],
      "sections": [
        {
          "title": "Clean Manifest Verification",
          "count": 2,
          "items": ["Zero dangerous or special permissions requested", "No YARA threat signatures matched"]
        }
      ],
      "extra_panels": [],
      "dyn_ui": {
        "extracted_urls": [],
        "frida_hooks": [],
        "logcat_outputs": { "file": [], "intent": [] }
      },
      "ai_output": "VERDICT: BENIGN\n\n1) OVERALL ASSESSMENT\nNo malicious behavior, dangerous permissions, or YARA threat signatures were detected in this application. DREBIN-215 ML classification scores this sample at low risk (8.4%).\n\n2) KEY EVIDENCE\n- [CONFIDENCE: HIGH] Requests only standard normal permissions (INTERNET, ACCESS_NETWORK_STATE, VIBRATE).\n- [CONFIDENCE: HIGH] Zero dynamic DEX loading, SMS interception, or overlay abuse indicators found.\n\n3) RECOMMENDATIONS\n- Safe for standard usage; no remediation required.",
      "ai_iocs": []
    }
  }
};
