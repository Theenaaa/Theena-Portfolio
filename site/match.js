"use strict";
document.documentElement.classList.add("js-ready");

const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s));
const stage = $("#pavilion"),
  scene = $(".scene"),
  film = $("video"),
  resultFrame = $(".result-frame"),
  impactEl = $(".impact"),
  board = $(".board"),
  ballDots = all(".balls i"),
  revealBox = $("#reveal"),
  toggle = $("#toggle"),
  modal = $("dialog"),
  menu = $(".mobileMenu"),
  nav = $("nav"),
  exit = $("#endFilm"),
  skipShot = $("#skipShot");
const chapters = ["walk", "drive", "pull"],
  markers = all(".timeline button");

// Complete verified case study data (matches index.html order; zero fabricated metrics or URLs).
const projects = [
  {
    innings: "Innings 01 · Lofted drive",
    title: "Invoice Risk Management",
    category: "Serverless Cloud Application",
    shot: "Lofted drive",
    clip: 1,
    poster: "drive.jpg",
    intro: "An AWS workflow that flags high-risk invoices before a reviewer approves them.",
    context:
      "Manual invoice verification makes it easy to miss mismatched supplier names or unusual amounts before approval. This project automates extraction and risk flagging so reviewers can focus immediately on invoices that require attention.",
    gamePlan:
      "An uploaded invoice lands in Amazon S3, triggering an AWS Lambda workflow using Tesseract.js OCR to extract fields and calculate a risk score stored in DynamoDB. High-risk records send email alerts via Amazon SNS, while API Gateway exposes REST endpoints for the review dashboard.",
    role:
      "I built the end-to-end serverless workflow from file upload to reviewer decision—connecting S3 ingestion, Lambda OCR parsing and risk scoring, DynamoDB storage, SNS alerting, and REST APIs through API Gateway.",
    playingXI: [
      ["AWS Lambda", "Executes OCR parsing, risk scoring, and API handlers on demand."],
      ["Amazon S3", "Stores uploaded invoice files and triggers processing events."],
      ["Amazon DynamoDB", "Persists extracted invoice fields, risk scores, and decisions."],
      ["API Gateway", "Exposes REST endpoints for the reviewer dashboard."],
      ["Amazon SNS", "Sends automated email alerts when an invoice is flagged high risk."],
      ["Tesseract.js", "Extracts text content from uploaded invoice images inside Lambda."],
      ["REST APIs", "Connects the review interface with stored scores and status updates."],
    ],
    highlights: [
      "Automated invoice data extraction workflow using Tesseract.js.",
      "Calculated risk scores to classify flagged vs routine invoices.",
      "Automated email notifications via Amazon SNS for high-risk invoices.",
      "REST APIs through API Gateway for retrieving scores and recording reviewer decisions.",
    ],
    result:
      "Delivered a functional serverless pipeline demonstrating event-driven ingestion, OCR extraction, risk classification, automated reviewer alerts, and decision tracking—all without managing persistent servers.",
    arch: {
      viewBox: "0 0 740 230",
      edges: [
        "M98,68 L138,68",
        "M228,68 L268,68",
        "M358,68 L398,68",
        "M488,68 L528,68",
        "M618,68 L646,68",
        "M573,94 L573,152",
        "M313,178 L313,94",
        "M228,178 L268,178",
      ],
      nodes: [
        { id: "upload", label: "Upload", x: 12, y: 42, w: 86, h: 52, cx: 55, cy: 68, desc: "A user uploads an invoice file from the client interface to begin automated review." },
        { id: "s3", label: "Amazon S3", x: 138, y: 42, w: 90, h: 52, cx: 183, cy: 68, desc: "Stores the raw uploaded invoice document and fires an object-created event." },
        { id: "lambda", label: "AWS Lambda", x: 268, y: 42, w: 90, h: 52, cx: 313, cy: 68, desc: "Runs serverless compute to orchestrate OCR extraction, scoring, and API actions." },
        { id: "ocr", label: "Tesseract OCR", x: 398, y: 42, w: 90, h: 52, cx: 443, cy: 68, desc: "Reads supplier name, invoice number, and amounts directly from the uploaded file." },
        { id: "risk", label: "Risk Analysis", x: 528, y: 42, w: 90, h: 52, cx: 573, cy: 68, desc: "Evaluates extracted fields against purchase rules and assigns a risk classification." },
        { id: "ddb", label: "DynamoDB", x: 646, y: 42, w: 84, h: 52, cx: 688, cy: 68, desc: "Stores the parsed invoice metadata, calculated risk score, and reviewer decision." },
        { id: "sns", label: "Amazon SNS", x: 528, y: 152, w: 90, h: 52, cx: 573, cy: 178, desc: "Separate notification branch sending automated email alerts for high-risk invoices." },
        { id: "apigw", label: "API Gateway", x: 268, y: 152, w: 90, h: 52, cx: 313, cy: 178, desc: "Routes REST requests from the reviewer dashboard securely to AWS Lambda." },
        { id: "dash", label: "Reviewer UI", x: 138, y: 152, w: 90, h: 52, cx: 183, cy: 178, desc: "Displays extracted details, risk scores, and records approve/reject decisions." },
      ],
      sequence: ["upload", "s3", "lambda", "ocr", "risk", "ddb", "sns", "dash", "apigw", "lambda"],
    },
    umpire: {
      sample: "Invoice INV-042",
      intro: "Sample invoice flagged for reviewer attention before approval.",
      meta: [
        ["Invoice No.", "INV-042"],
        ["Amount", "₹48,500"],
        ["Risk Level", "High Risk"],
        ["Reason", "Supplier name differs from purchase order"],
      ],
      choices: [
        ["Approve Invoice", "APPROVED", "Approved. Decision recorded locally for this sample workflow.", "positive"],
        ["Reject Invoice", "REJECTED", "Rejected. Held for supplier correction in this sample workflow.", "hold"],
      ],
    },
  },
  {
    innings: "Innings 02 · Pull shot",
    title: "SahaYatri",
    category: "Eco-Cultural Tourism Platform",
    badge: "Smart India Hackathon 2025 · Finalist",
    shot: "Pull shot",
    clip: 2,
    poster: "pull.jpg",
    intro:
      "A tourism dashboard I built for Jharkhand. SahaYatri reached the Smart India Hackathon 2025 finals.",
    context:
      "Eco-cultural tourism administrators in Jharkhand need reliable visibility into local guides, homestays, and artisans before approving listings—ensuring community experiences are verified and easy to manage.",
    gamePlan:
      "As part of our Smart India Hackathon team project, the platform separates public discovery from administrative governance using a React.js dashboard connected through Node.js REST APIs to a PostgreSQL database.",
    role:
      "I developed the tourism administration dashboard in React.js and integrated backend REST APIs built with Node.js and PostgreSQL to review vendors, manage listings, and monitor community activity. Other team components are outside my individual contribution.",
    playingXI: [
      ["React.js", "Builds the responsive tourism administration dashboard and review screens."],
      ["Node.js", "Serves backend REST API endpoints for reading and updating vendor records."],
      ["REST APIs", "Bridges dashboard review actions cleanly with database persistence."],
      ["PostgreSQL", "Stores structured vendor profiles, listings, and verification status."],
    ],
    highlights: [
      "Developed the tourism administration dashboard interface.",
      "Implemented vendor verification and listing management workflows.",
      "Integrated frontend actions with Node.js REST APIs.",
      "Connected administrative workflows with PostgreSQL records.",
      "Supported monitoring of community tourism activity.",
    ],
    result:
      "Reached the Smart India Hackathon 2025 Finals as part of the SahaYatri team, delivering a working vendor verification and listing management workflow for Jharkhand eco-cultural tourism.",
    arch: {
      viewBox: "0 0 700 185",
      edges: [
        "M158,76 L208,76",
        "M328,76 L378,76",
        "M498,76 L548,76",
        "M608,104 Q348,162 98,104",
      ],
      nodes: [
        { id: "ui", label: "React Dashboard", x: 28, y: 50, w: 130, h: 52, cx: 93, cy: 76, desc: "Admin dashboard where reviewers inspect vendors, manage listings, and track community activity." },
        { id: "api", label: "REST API", x: 208, y: 50, w: 120, h: 52, cx: 268, cy: 76, desc: "Structured HTTP contract transferring vendor queries and status updates between client and server." },
        { id: "node", label: "Node.js", x: 378, y: 50, w: 120, h: 52, cx: 438, cy: 76, desc: "Validates administrative actions, coordinates business logic, and executes SQL queries." },
        { id: "pg", label: "PostgreSQL", x: 548, y: 50, w: 122, h: 52, cx: 609, cy: 76, desc: "Stores relational vendor records, listing entries, and verification states; returns updated records." },
      ],
      sequence: ["ui", "api", "node", "pg", "ui"],
    },
    umpire: {
      sample: "Forest Trail Guides",
      intro: "Sample vendor verification request submitted in Ranchi, Jharkhand.",
      meta: [
        ["Vendor", "Forest Trail Guides"],
        ["Category", "Eco-Cultural Guide"],
        ["Location", "Ranchi, Jharkhand"],
        ["Current Status", "Pending Verification"],
      ],
      choices: [
        ["Verify Vendor", "VERIFIED", "Verified. Sample vendor is now marked eligible for listing.", "positive"],
        ["Request Details", "PENDING", "Pending. Sample profile stays in the review queue awaiting details.", "hold"],
      ],
    },
  },
];

const notice = (t) => ($("#notice").textContent = t);
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

// Prefer smaller VP9 WebM clips when natively supported (~61% smaller than MP4),
// with automatic bidirectional fallback to MP4.
function pickPrimaryExt() {
  const ua = navigator.userAgent;
  const isSafari = /Safari/i.test(ua) && !/Chrome|Chromium|Edg|OPR|Firefox/i.test(ua);
  if (!isSafari && film.canPlayType('video/webm; codecs="vp9"') === "probably") return "webm";
  return "mp4";
}
const primaryExt = pickPrimaryExt();
const backupExt = primaryExt === "webm" ? "mp4" : "webm";

// Keep the walkout short. The full list remains visible in the honours board.
all("#stats .records > div")
  .slice(0, 4)
  .forEach((line, i) => {
    const copy = line.cloneNode(true);
    copy.removeAttribute("data-reveal");
    copy.classList.remove("in");
    copy.style.setProperty("--s", i);
    $("#walkout .records").append(copy);
  });

// Scroll-reveal choreography for below-the-fold heritage sheets.
const revealTargets = all("[data-reveal]");
if (motion.matches || !("IntersectionObserver" in window)) {
  revealTargets.forEach((el) => el.classList.add("in"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -6% 0px" },
  );
  revealTargets.forEach((el) => revealObserver.observe(el));
}

// Scroll-linked red leather cricket ball rolling across the Debut Cap walnut ledge
// and gentle depth parallax on the Player Profile jersey illustration.
const debutRoom = $("#experience");
const rollingBall = $("#rollingBall");
const jerseyImg = $(".jersey-figure img");
if (!motion.matches && (debutRoom || jerseyImg)) {
  let scrollRaf = 0;
  function updateScrollMotion() {
    scrollRaf = 0;
    const vh = window.innerHeight || 800;
    if (debutRoom && rollingBall) {
      const rect = debutRoom.getBoundingClientRect();
      const raw = (vh * 0.85 - rect.top) / (rect.height + vh * 0.35);
      const clamped = Math.max(0, Math.min(1, raw));
      debutRoom.style.setProperty("--roll-progress", clamped.toFixed(4));
    }
    if (jerseyImg) {
      const rect = jerseyImg.getBoundingClientRect();
      if (rect.bottom > -80 && rect.top < vh + 80) {
        const offset = ((rect.top + rect.height / 2 - vh / 2) / vh) * -22;
        jerseyImg.style.setProperty("--jersey-y", offset.toFixed(2) + "px");
      }
    }
  }
  const onScroll = () => {
    if (!scrollRaf) scrollRaf = requestAnimationFrame(updateScrollMotion);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  updateScrollMotion();
}

// Scroll-linked Academy cricket-ball seam timeline draw
const academyTl = $("#academyTimeline");
if (academyTl && !motion.matches) {
  let tlRaf = 0;
  function updateSeamTimeline() {
    tlRaf = 0;
    const vh = window.innerHeight || 800;
    const rect = academyTl.getBoundingClientRect();
    const raw = (vh * 0.78 - rect.top) / Math.max(200, rect.height * 0.92);
    academyTl.style.setProperty("--seam-draw", Math.max(0.08, Math.min(1, raw)).toFixed(4));
  }
  const onTlScroll = () => {
    if (!tlRaf) tlRaf = requestAnimationFrame(updateSeamTimeline);
  };
  window.addEventListener("scroll", onTlScroll, { passive: true });
  window.addEventListener("resize", onTlScroll, { passive: true });
  updateSeamTimeline();
}

// =====================================================================
// STICKY CLUB NAVIGATION + ACTIVE SECTION TRACKING
// =====================================================================
const stickyNav = $("#stickyNav");
const stickyLinks = all(".sticky-links a");
const trackedSections = ["profile", "experience", "projects", "stats", "kit", "contact"]
  .map((id) => $("#" + id))
  .filter(Boolean);

if (stickyNav) {
  const stickyTabEls = all("#stickyNav a");
  const syncSticky = () => {
    const show = stage.dataset.mode === "cover" && window.scrollY > Math.max(420, stage.offsetHeight * 0.72);
    stickyNav.classList.toggle("is-visible", show);
    stickyNav.setAttribute("aria-hidden", String(!show));
    stickyTabEls.forEach((a) => a.setAttribute("tabindex", show ? "0" : "-1"));
  };
  window.addEventListener("scroll", syncSticky, { passive: true });
  window.addEventListener("resize", syncSticky, { passive: true });
  syncSticky();
}

if (stickyLinks.length && "IntersectionObserver" in window) {
  const secObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const hash = "#" + visible.target.id;
      stickyLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === hash));
    },
    { threshold: [0.18, 0.4, 0.65], rootMargin: "-15% 0px -35% 0px" },
  );
  trackedSections.forEach((sec) => secObserver.observe(sec));
}

// =====================================================================
// THE KIT BAG — EQUIPMENT HIGHLIGHT SYNC
// =====================================================================
const kitCats = all(".kit-cat");
const kitPins = all(".kit-pin");
function setKitHighlight(key) {
  kitCats.forEach((c) => c.classList.toggle("is-active", c.dataset.kit === key));
  kitPins.forEach((p) => p.classList.toggle("is-lit", p.dataset.pin === key));
}
kitCats.forEach((cat) => {
  const key = cat.dataset.kit;
  cat.addEventListener("pointerenter", () => setKitHighlight(key));
  cat.addEventListener("pointerleave", () => setKitHighlight(null));
  cat.addEventListener("focus", () => setKitHighlight(key));
  cat.addEventListener("blur", () => setKitHighlight(null));
  cat.addEventListener("click", () => {
    const active = cat.classList.contains("is-active");
    setKitHighlight(active ? null : key);
  });
});

// Dynamic copyright year & Copy Email interaction
const copyYearEl = $("#copyYear");
if (copyYearEl) copyYearEl.textContent = "© " + new Date().getFullYear() + " · The Pavilion";

const copyEmailBtn = $("#copyEmail");
if (copyEmailBtn) {
  copyEmailBtn.addEventListener("click", async () => {
    const email = copyEmailBtn.dataset.email || "theena2006@gmail.com";
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = email;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.append(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    copyEmailBtn.textContent = "Copied ✓";
    copyEmailBtn.classList.add("is-copied");
    setTimeout(() => {
      copyEmailBtn.textContent = "Copy email";
      copyEmailBtn.classList.remove("is-copied");
    }, 2200);
  });
}

// =====================================================================
// THE DEBUT CAP — MATCH REPORT DIALOG
// =====================================================================
const memDetails = {
  cap: [
    "Professional Debut · 2024",
    "Web Development Intern at Tech Octanet Services Pvt Ltd (June – August 2024) — applying semantic HTML, CSS and teamwork to responsive web interfaces.",
  ],
  bat: [
    "Skills Developed",
    "HTML5 semantic document structure, CSS3 styling and spacing, and CSS Flexbox responsive layouts adapting cleanly across desktop and mobile screens.",
  ],
  ball: [
    "Innings Highlights",
    "Built a responsive landing page and to-do list interface, implemented adaptable Flexbox layouts, and collaborated with the team to improve navigation and visual consistency.",
  ],
};
const memSpots = all(".room-spot");
const memNote = $("#memNote");
memSpots.forEach((spot) => {
  spot.addEventListener("click", () => {
    const key = spot.dataset.mem;
    const entry = memDetails[key];
    if (!entry || !memNote) return;
    memSpots.forEach((s) => s.classList.toggle("is-active", s === spot));
    $("#memLabel").textContent = entry[0];
    $("#memText").textContent = entry[1];
    memNote.hidden = false;
  });
});

const expModal = $("#experienceModal");
const openExpBtn = $("#openExperience");
const closeExpBtn = $("#closeExp");
const closeExpBack = $("#closeExpBack");
if (expModal && openExpBtn) {
  openExpBtn.addEventListener("click", () => {
    expModal.showModal();
    expModal.scrollTop = 0;
  });
  if (closeExpBtn) closeExpBtn.addEventListener("click", () => expModal.close());
  if (closeExpBack) closeExpBack.addEventListener("click", () => expModal.close());
  expModal.addEventListener("click", (e) => {
    if (e.target === expModal) {
      const b = expModal.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
        expModal.close();
    }
  });
  expModal.addEventListener("close", () => {
    openExpBtn.focus({ preventScroll: true });
  });
}

// Subtle desktop-only layered parallax on the pavilion background & foreground portrait.
if (window.matchMedia("(pointer: fine)").matches) {
  let targetX = 0,
    targetY = 0,
    parallaxRaf = 0;
  function applyParallax() {
    parallaxRaf = 0;
    stage.style.setProperty("--px", (targetX * 0.65).toFixed(2) + "px");
    stage.style.setProperty("--py", (targetY * 0.55).toFixed(2) + "px");
    stage.style.setProperty("--fx", (targetX * -1.1).toFixed(2) + "px");
    stage.style.setProperty("--fy", (targetY * -0.45).toFixed(2) + "px");
  }
  stage.addEventListener("pointermove", (e) => {
    if (state !== "cover" || motion.matches) return;
    const rect = stage.getBoundingClientRect();
    targetX = ((e.clientX - rect.left) / rect.width - 0.5) * -12;
    targetY = ((e.clientY - rect.top) / rect.height - 0.5) * -8;
    if (!parallaxRaf) parallaxRaf = requestAnimationFrame(applyParallax);
  });
  stage.addEventListener("pointerleave", () => {
    targetX = 0;
    targetY = 0;
    if (!parallaxRaf) parallaxRaf = requestAnimationFrame(applyParallax);
  });
}

function navState(flag) {
  nav.classList.toggle("open", flag);
  menu.setAttribute("aria-expanded", flag);
  menu.querySelector("use").setAttribute("href", flag ? "#exit" : "#menu");
}
menu.onclick = () => navState(!nav.classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target) && !nav.contains(e.target)) navState(false);
});

let current = -1,
  state = "cover",
  paused = false,
  hoverPaused = false,
  elapsed = 0,
  limit = 0,
  previous = 0,
  timer = 0,
  syncRaf = 0,
  waitTimeout = 0,
  switchTimeout = 0,
  lastSound = -1,
  lastScored = -1,
  fromMovie = false,
  lastTrigger = null,
  serial = 0,
  prefetchEl = null;

// Prefetch next chapter silently into HTTP cache when connection allows.
function prefetchChapter(index) {
  if (index >= chapters.length) return;
  const conn = navigator.connection;
  if (conn && (conn.saveData || /2g/.test(conn.effectiveType || ""))) return;
  const nextUrl = chapters[index] + "." + primaryExt;
  if (prefetchEl && prefetchEl.dataset.url === nextUrl) return;
  if (prefetchEl) {
    prefetchEl.src = "";
    prefetchEl.remove();
  }
  prefetchEl = document.createElement("video");
  prefetchEl.preload = "auto";
  prefetchEl.muted = true;
  prefetchEl.playsInline = true;
  prefetchEl.dataset.url = nextUrl;
  prefetchEl.src = nextUrl;
  prefetchEl.style.display = "none";
  document.body.append(prefetchEl);
  if (index > 0) {
    const img = new Image();
    img.src = chapters[index] + ".jpg";
  }
}

// Procedural Web Audio API foley (created lazily after user gesture).
let enabled = false,
  audio,
  master,
  noiseBuffer;
function initAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  if (!audio) {
    audio = new AC();
    master = audio.createGain();
    master.gain.value = 0;
    master.connect(audio.destination);
    noiseBuffer = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate);
    const samples = noiseBuffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    const ambient = audio.createBufferSource(),
      filter = audio.createBiquadFilter(),
      vol = audio.createGain();
    ambient.buffer = noiseBuffer;
    ambient.loop = true;
    filter.type = "bandpass";
    filter.frequency.value = 540;
    filter.Q.value = 0.68;
    vol.gain.value = 0.072;
    ambient.connect(filter).connect(vol).connect(master);
    ambient.start();
  }
  if (audio.state === "suspended") audio.resume();
  return true;
}
function syncAudio() {
  if (!master || !audio) return;
  const active =
    enabled &&
    !paused &&
    !modal.open &&
    !document.hidden &&
    (current >= 0 || stage.getBoundingClientRect().bottom > 60);
  if (active && audio.state === "suspended") audio.resume();
  master.gain.setTargetAtTime(active ? 0.66 : 0, audio.currentTime, 0.065);
}
function fx(freq, volume, duration, tone = false, delay = 0, q = 1) {
  if (!enabled || !audio || paused) return;
  const at = audio.currentTime + delay,
    source = tone ? audio.createOscillator() : audio.createBufferSource(),
    gain = audio.createGain();
  if (tone) {
    source.type = "triangle";
    source.frequency.setValueAtTime(freq, at);
    source.frequency.exponentialRampToValueAtTime(freq * 0.48, at + duration);
    source.connect(gain);
  } else {
    source.buffer = noiseBuffer;
    const filter = audio.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = freq;
    filter.Q.value = q;
    source.connect(filter).connect(gain);
  }
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + (duration > 1 ? 0.28 : 0.006));
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  gain.connect(master);
  source.start(at);
  source.stop(at + duration);
}
function playSixChime() {
  if (!enabled || !audio || paused) return;
  const at = audio.currentTime;
  [392, 493.88, 587.33].forEach((freq, i) => {
    const osc = audio.createOscillator(),
      gain = audio.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, at + i * 0.04);
    gain.gain.setValueAtTime(0.0001, at + i * 0.04);
    gain.gain.exponentialRampToValueAtTime(0.045, at + i * 0.04 + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + i * 0.04 + 1.15);
    osc.connect(gain).connect(master);
    osc.start(at + i * 0.04);
    osc.stop(at + i * 0.04 + 1.2);
  });
}
function toggleSound() {
  if (!enabled && !initAudio()) return;
  enabled = !enabled;
  $("#sound span").textContent = enabled ? "Sound on" : "Sound off";
  $("#sound").setAttribute("aria-pressed", enabled);
  syncAudio();
}
$("#sound").onclick = toggleSound;

const sayScore = (n, animate = false) => {
  $(".board strong").textContent = n * 6 + "*";
  $(".board small").textContent = "0." + n + " ov";
  ballDots.forEach((dot, i) => dot.classList.toggle("six-hit", i < n));
  if (animate && n !== lastScored && !motion.matches) {
    board.classList.remove("tick");
    void board.offsetWidth;
    board.classList.add("tick");
  }
  lastScored = n;
};

function triggerImpact() {
  if (motion.matches) return;
  scene.classList.remove("hit");
  impactEl.classList.remove("flash");
  void scene.offsetWidth;
  scene.classList.add("hit");
  impactEl.classList.add("flash");
}

function clearTimers() {
  cancelAnimationFrame(timer);
  cancelAnimationFrame(syncRaf);
  clearTimeout(waitTimeout);
  clearTimeout(switchTimeout);
  timer = 0;
  syncRaf = 0;
  waitTimeout = 0;
  switchTimeout = 0;
  previous = 0;
}

function display(mode) {
  state = mode;
  stage.dataset.mode = mode === "six" ? "shot" : mode;
  for (const [sel, name] of [
    ["#cover", "cover"],
    ["#walkout", "walk"],
    ["#live", "shot"],
    ["#six", "six"],
    ["#reveal", "result"],
  ])
    $(sel).hidden = mode !== name;
  toggle.hidden = exit.hidden = mode === "cover";
  if (skipShot) skipShot.hidden = !(mode === "shot" && current > 0);
  if (stickyNav && mode !== "cover") {
    stickyNav.classList.remove("is-visible");
    stickyNav.setAttribute("aria-hidden", "true");
  }
  $("#waiting").hidden = true;
  if (mode === "result") toggle.hidden = current === 2;
  if (mode === "six") $("#live").hidden = false;
  if (mode !== "result") {
    revealBox.classList.remove("auto-advance");
    revealBox.style.setProperty("--auto-fill", "0");
    resultFrame.classList.remove("visible");
  }
}

function progress(value) {
  const clamped = Math.max(0, Math.min(1, value));
  markers.forEach((b, i) => {
    b.style.setProperty("--fill", (current === i ? clamped : current > i ? 1 : 0) * 100 + "%");
    if (i === current) b.setAttribute("aria-current", "true");
    else b.removeAttribute("aria-current");
  });
}

function startSyncLoop(token) {
  cancelAnimationFrame(syncRaf);
  function sync() {
    if (token !== serial || paused || !["walk", "shot"].includes(state)) {
      syncRaf = 0;
      return;
    }
    if (film.readyState >= 2 && film.duration) {
      const s = film.currentTime;
      if (film.ended) {
        syncRaf = 0;
        endClip();
        return;
      }
      progress((s / film.duration) * (current ? 1 : 0.72));
      if (!current) {
        const beat = Math.floor(s / 0.595);
        if (beat !== lastSound) {
          fx(165, 0.52, 0.25, false, 0, 1.15);
          fx(88, 0.16, 0.085, true);
          lastSound = beat;
        }
      } else {
        const hits = [0.11, 0.41, 0.69, 0.96, 1.24, 1.65, current === 1 ? 2.9 : 2.66, 3.43, 4.2];
        while (lastSound + 1 < hits.length && s >= hits[lastSound + 1]) {
          lastSound++;
          if (lastSound === 7) {
            triggerImpact();
            fx(1760, 0.86, 0.11, false, 0, 1.5);
            fx(520, 0.52, 0.145, true);
            fx(840, 0.52, 2.75, false, 0.075, 0.9);
          } else if (lastSound === 8) fx(750, 0.36, 2.47, false, 0, 0.85);
          else {
            fx(210, 0.31, 0.18);
            fx(110, 0.1, 0.09, true);
          }
        }
      }
    }
    syncRaf = requestAnimationFrame(sync);
  }
  syncRaf = requestAnimationFrame(sync);
}

function pause(v) {
  paused = v;
  toggle.setAttribute("aria-label", v ? "Resume innings" : "Pause innings");
  toggle.querySelector("use").setAttribute("href", v ? "#play" : "#pause");
  previous = 0;
  if (v) {
    film.pause();
    cancelAnimationFrame(syncRaf);
    syncRaf = 0;
  } else if ((state === "shot" || state === "walk") && !film.ended && film.src) {
    playVideo(serial);
    startSyncLoop(serial);
  }
  syncAudio();
}

function reset(focus = false) {
  serial++;
  clearTimers();
  stage.classList.remove("on", "switching");
  scene.classList.remove("hit");
  impactEl.classList.remove("flash");
  film.pause();
  film.removeAttribute("src");
  film.load();
  resultFrame.classList.remove("visible");
  resultFrame.removeAttribute("src");
  current = -1;
  lastScored = -1;
  hoverPaused = false;
  display("cover");
  progress(0);
  pause(false);
  if (focus) $("#begin").focus({ preventScroll: true });
}

// Pause the clock while a demo is open, pointer hovers the reveal card, or playback is paused.
function wait(ms, done, onTick) {
  cancelAnimationFrame(timer);
  elapsed = 0;
  limit = ms;
  previous = 0;
  function clock(t) {
    if (!paused && !(state === "result" && hoverPaused) && previous) {
      elapsed += Math.min(t - previous, 120);
    }
    previous = t;
    const ratio = Math.min(1, elapsed / limit);
    if (onTick) onTick(ratio);
    if (state === "walk") progress(0.72 + 0.28 * ratio);
    if (elapsed >= limit) {
      cancelAnimationFrame(timer);
      timer = 0;
      done();
    } else timer = requestAnimationFrame(clock);
  }
  timer = requestAnimationFrame(clock);
}

revealBox.addEventListener("pointerenter", () => {
  if (state === "result" && current === 1) hoverPaused = true;
});
revealBox.addEventListener("pointerleave", () => {
  hoverPaused = false;
});
revealBox.addEventListener("focusin", () => {
  if (state === "result" && current === 1) hoverPaused = true;
});
revealBox.addEventListener("focusout", () => {
  if (!revealBox.contains(document.activeElement)) hoverPaused = false;
});

function showResultFrame(src) {
  resultFrame.classList.remove("visible");
  const revealNow = () => {
    if (state === "result") {
      requestAnimationFrame(() => resultFrame.classList.add("visible"));
    }
  };
  resultFrame.onload = revealNow;
  resultFrame.src = src;
  if (resultFrame.complete && resultFrame.naturalWidth > 0) revealNow();
}

function reveal() {
  cancelAnimationFrame(timer);
  timer = 0;
  const item = projects[current - 1];
  $("#reveal .eyebrow").textContent = item.shot + " · " + current * 6 + " runs total";
  $("#reveal h2").textContent = item.title;
  $("#reveal p").textContent = item.intro;
  $("#next .next-label").textContent = current === 1 ? "Next ball" : "Full scorecard";
  hoverPaused = false;
  display("result");
  showResultFrame(chapters[current] + ".jpg");
  progress(1);
  notice("Six. " + item.title);
  syncAudio();
  if (current === 1) {
    prefetchChapter(2);
    revealBox.classList.add("auto-advance");
    wait(
      8000,
      () => start(2),
      (ratio) => revealBox.style.setProperty("--auto-fill", ratio.toFixed(4)),
    );
  }
}

function endClip() {
  if (!["walk", "shot"].includes(state)) return;
  clearTimers();
  $("#waiting").hidden = true;
  if (current === 0) {
    prefetchChapter(1);
    wait(2900, () => start(1));
    return;
  }
  sayScore(current, true);
  display("six");
  progress(1);
  fx(980, 0.48, 2.7, false, 0, 0.9);
  playSixChime();
  wait(1300, reveal);
}

let triedBackup = false;
function fallback(token) {
  if (token !== serial || current < 0 || !["shot", "walk"].includes(state)) return;
  if (!triedBackup) {
    triedBackup = true;
    film.src = chapters[current] + "." + backupExt;
    playVideo(token);
    return;
  }
  $("#waiting").hidden = true;
  stage.classList.remove("on");
  notice("Animation unavailable. Showing portfolio highlights.");
  if (!current) wait(5700, () => start(1));
  else reveal();
}
function playVideo(token) {
  film.play().catch((e) => {
    if (token !== serial || e.name === "AbortError" || paused) return;
    if (e.name === "NotAllowedError") pause(true);
    else fallback(token);
  });
}

// A chapter switch invalidates pending events from the previous clip and dips cleanly through the shutter.
function start(index) {
  navState(false);
  const token = ++serial;
  clearTimers();
  stage.classList.remove("on");
  stage.classList.add("switching");
  scene.classList.remove("hit");
  impactEl.classList.remove("flash");
  film.pause();
  stage.scrollIntoView({ behavior: "instant", block: "start" });
  current = index;
  lastSound = -1;
  triedBackup = false;
  hoverPaused = false;
  display(index ? "shot" : "walk");
  progress(0);
  paused = false;
  toggle.querySelector("use").setAttribute("href", "#pause");
  toggle.setAttribute("aria-label", "Pause innings");
  sayScore(Math.max(0, index - 1), false);
  syncAudio();
  notice(index ? projects[index - 1].shot : "Walkout. Player stats.");
  film.src = chapters[index] + "." + primaryExt;
  playVideo(token);
  toggle.focus({ preventScroll: true });
  switchTimeout = setTimeout(() => {
    if (token === serial) stage.classList.remove("switching");
  }, motion.matches ? 0 : 180);
  waitTimeout = setTimeout(() => {
    if (serial === token && film.readyState < 2 && ["shot", "walk"].includes(state))
      $("#waiting").hidden = false;
  }, 520);
  startSyncLoop(token);
}

film.addEventListener("playing", () => {
  if (state === "walk" || state === "shot") {
    clearTimeout(waitTimeout);
    waitTimeout = 0;
    stage.classList.add("on");
    stage.classList.remove("switching");
    $("#waiting").hidden = true;
    prefetchChapter(current + 1);
  }
});
film.addEventListener("ended", () => {
  if (film.ended) endClip();
});
film.addEventListener("waiting", () => {
  if (current >= 0 && film.readyState < 2 && !paused) $("#waiting").hidden = false;
});
film.addEventListener("error", () => {
  if (current >= 0 && ["shot", "walk"].includes(state)) fallback(serial);
});

toggle.onclick = () => pause(!paused);
exit.onclick = () => reset(true);
if (skipShot) {
  skipShot.onclick = () => {
    if (current > 0) {
      const idx = current - 1;
      reset();
      details(idx, false, $("#projects"));
    }
  };
}
$("#begin").onclick = () => start(0);
all("[data-jump]").forEach((b) => (b.onclick = () => start(+b.dataset.jump)));
all('a[href^="#"]').forEach((a) =>
  a.addEventListener("click", () => {
    if (current >= 0) reset();
    navState(false);
  }),
);
$("#next").onclick = () => {
  if (current === 1) start(2);
  else {
    reset();
    $("#projects").scrollIntoView({ behavior: motion.matches ? "instant" : "smooth" });
  }
};

// =====================================================================
// INTERACTIVE WAGON WHEEL (TWO-WAY SYNC + 3D PERSPECTIVE TILT)
// =====================================================================
const wagonSvg = $("#wagonSvg");
const wagonTilt = $("#wagonTilt");
const wagonShots = all(".ww-shot");
const scorecardRows = all(".scorecard-row");
const wwFilters = all(".ww-filter");

function setHighlight(idx) {
  const active = idx !== null && idx !== undefined;
  if (wagonSvg) wagonSvg.classList.toggle("has-active", active);
  wagonShots.forEach((s) => s.classList.toggle("is-highlighted", active && +s.dataset.shot === idx));
  scorecardRows.forEach((r) =>
    r.classList.toggle("is-highlighted", active && +r.dataset.projectRow === idx),
  );
}

wagonShots.forEach((shot) => {
  const idx = +shot.dataset.shot;
  shot.addEventListener("pointerenter", () => setHighlight(idx));
  shot.addEventListener("pointerleave", () => setHighlight(null));
  shot.addEventListener("focus", () => setHighlight(idx));
  shot.addEventListener("blur", () => setHighlight(null));
  shot.addEventListener("click", () => start(idx + 1));
  shot.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      start(idx + 1);
    }
  });
});

scorecardRows.forEach((row) => {
  const idx = +row.dataset.projectRow;
  row.addEventListener("pointerenter", () => setHighlight(idx));
  row.addEventListener("pointerleave", () => setHighlight(null));
  row.addEventListener("focusin", () => setHighlight(idx));
  row.addEventListener("focusout", () => {
    if (!row.contains(document.activeElement)) setHighlight(null);
  });
  row.addEventListener("click", (e) => {
    if (!e.target.closest("button")) details(idx, false, row);
  });
  row.addEventListener("keydown", (e) => {
    if (e.target === row && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      details(idx, false, row);
    }
  });
});

wwFilters.forEach((btn) => {
  btn.addEventListener("click", () => {
    const val = btn.dataset.filter;
    wwFilters.forEach((b) => b.classList.toggle("is-active", b === btn));
    wagonShots.forEach((shot) => {
      const dim = val !== "all" && shot.dataset.shot !== val;
      shot.classList.toggle("is-dimmed", dim);
    });
    if (val === "all") setHighlight(null);
    else setHighlight(+val);
  });
});

// Subtle mouse-driven 3D tilt on desktop fine-pointer devices.
if (wagonTilt && window.matchMedia("(pointer: fine)").matches && !motion.matches) {
  let tiltRaf = 0,
    rx = 0,
    ry = 0;
  function applyTilt() {
    tiltRaf = 0;
    wagonTilt.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
  }
  wagonTilt.addEventListener("pointermove", (e) => {
    const rect = wagonTilt.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rx = ny * -7;
    ry = nx * 8;
    if (!tiltRaf) tiltRaf = requestAnimationFrame(applyTilt);
  });
  wagonTilt.addEventListener("pointerleave", () => {
    rx = 0;
    ry = 0;
    if (!tiltRaf) tiltRaf = requestAnimationFrame(applyTilt);
  });
}

// =====================================================================
// INTERACTIVE SHOWCASE MOCKUPS (LOCAL SAMPLE DATA ONLY)
// =====================================================================
const sampleInvoices = [
  {
    vendor: "Apex Supplies Pvt Ltd",
    risk: "High Risk",
    riskCls: "is-high",
    num: "INV-042",
    amt: "₹48,500",
    ocr: "Tesseract · Parsed",
    alert: "Amazon SNS sent",
    note: "Supplier name differs from the purchase order record.",
  },
  {
    vendor: "Kaveri Office Goods",
    risk: "Low Risk",
    riskCls: "is-clear",
    num: "INV-039",
    amt: "₹12,400",
    ocr: "Tesseract · Parsed",
    alert: "No alert needed",
    note: "All extracted fields match the approved purchase order.",
  },
];
all("[data-inv]").forEach((tab) => {
  tab.addEventListener("click", () => {
    const inv = sampleInvoices[+tab.dataset.inv];
    all("[data-inv]").forEach((t) => {
      const on = t === tab;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", on);
    });
    $("#invVendor").textContent = inv.vendor;
    const riskEl = $("#invRisk");
    riskEl.textContent = inv.risk;
    riskEl.className = "risk-pill " + inv.riskCls;
    $("#invNum").textContent = inv.num;
    $("#invAmt").textContent = inv.amt;
    $("#invOcr").textContent = inv.ocr;
    $("#invAlert").textContent = inv.alert;
    $("#invNote").textContent = inv.note;
    $("#invStatus").textContent = "";
  });
});
all("[data-inv-decide]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const act = btn.dataset.invDecide;
    $("#invStatus").textContent =
      act === "approve"
        ? "SAMPLE · APPROVED — Recorded locally"
        : "SAMPLE · REJECTED — Held for review";
  });
});

all("[data-sy]").forEach((tab) => {
  tab.addEventListener("click", () => {
    const key = tab.dataset.sy;
    all("[data-sy]").forEach((t) => {
      const on = t === tab;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", on);
    });
    all("[data-sy-panel]").forEach((panel) => {
      panel.hidden = panel.dataset.syPanel !== key;
    });
  });
});
const syVerifyBtn = $("#syVerifyBtn");
if (syVerifyBtn) {
  syVerifyBtn.addEventListener("click", () => {
    const verified = syVerifyBtn.textContent === "Verified";
    syVerifyBtn.textContent = verified ? "Verify" : "Verified";
    $("#syStatus").textContent = verified
      ? ""
      : "SAMPLE · Forest Trail Guides marked Verified locally";
  });
}

// =====================================================================
// EDITORIAL CASE STUDY MODAL + MATCH ANALYSIS + THIRD UMPIRE REVIEW
// =====================================================================
let archTimer = 0;
function stopArch() {
  clearInterval(archTimer);
  archTimer = 0;
}

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

function sectionBlock(num, title) {
  const sec = el("section", "case-section");
  const head = el("div", "case-sec-head");
  head.append(el("span", "case-num", num), el("h3", "", title));
  sec.append(head);
  return sec;
}

function buildArchDiagram(arch) {
  const box = el("div", "arch-box");
  const controls = el("div", "arch-controls");
  const playBtn = el("button", "is-active", "Play Workflow");
  const pauseBtn = el("button", "", "Pause");
  const restartBtn = el("button", "", "Restart");
  controls.append(playBtn, pauseBtn, restartBtn);

  const scroller = el("div", "arch-scroll");
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("class", "arch-svg");
  svg.setAttribute("viewBox", arch.viewBox);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Interactive system architecture workflow diagram");

  arch.edges.forEach((d) => {
    const p = document.createElementNS(ns, "path");
    p.setAttribute("d", d);
    p.setAttribute("fill", "none");
    p.setAttribute("stroke", "rgba(212,175,115,0.55)");
    p.setAttribute("stroke-width", "1.6");
    p.setAttribute("stroke-dasharray", "4 4");
    svg.append(p);
  });

  const nodeMap = new Map();
  const nodeEls = new Map();
  arch.nodes.forEach((n) => {
    nodeMap.set(n.id, n);
    const g = document.createElementNS(ns, "g");
    g.setAttribute("class", "arch-node");
    g.setAttribute("tabindex", "0");
    g.setAttribute("role", "button");
    g.setAttribute("aria-label", n.label + ": " + n.desc);
    const r = document.createElementNS(ns, "rect");
    r.setAttribute("x", n.x);
    r.setAttribute("y", n.y);
    r.setAttribute("width", n.w);
    r.setAttribute("height", n.h);
    r.setAttribute("rx", "3");
    const t = document.createElementNS(ns, "text");
    t.setAttribute("x", n.cx);
    t.setAttribute("y", n.cy + 3.5);
    t.textContent = n.label;
    g.append(r, t);
    svg.append(g);
    nodeEls.set(n.id, g);
  });

  const first = nodeMap.get(arch.sequence[0]);
  const ball = document.createElementNS(ns, "circle");
  ball.setAttribute("class", "arch-ball");
  ball.setAttribute("r", "6");
  ball.setAttribute("cx", first.cx);
  ball.setAttribute("cy", first.cy - 18);
  ball.setAttribute("fill", "#a62d2d");
  ball.setAttribute("stroke", "#faf0d7");
  ball.setAttribute("stroke-width", "1.2");
  svg.append(ball);
  scroller.append(svg);

  const detail = el("div", "arch-detail");
  const dLabel = el("small", "", "");
  const dText = el("p", "", "");
  detail.append(dLabel, dText);
  box.append(controls, scroller, detail);

  let step = 0;
  function showStep(i) {
    const id = arch.sequence[i];
    const n = nodeMap.get(id);
    if (!n) return;
    nodeEls.forEach((g, key) => g.classList.toggle("is-active", key === id));
    ball.setAttribute("cx", n.cx);
    ball.setAttribute("cy", n.cy - 18);
    dLabel.textContent = `Stage ${i + 1} of ${arch.sequence.length} · ${n.label}`;
    dText.textContent = n.desc;
  }

  function startWorkflow() {
    stopArch();
    playBtn.classList.add("is-active");
    pauseBtn.classList.remove("is-active");
    if (motion.matches) return;
    archTimer = setInterval(() => {
      step = (step + 1) % arch.sequence.length;
      showStep(step);
    }, 1550);
  }

  playBtn.onclick = startWorkflow;
  pauseBtn.onclick = () => {
    stopArch();
    playBtn.classList.remove("is-active");
    pauseBtn.classList.add("is-active");
  };
  restartBtn.onclick = () => {
    step = 0;
    showStep(0);
    startWorkflow();
  };

  arch.nodes.forEach((n) => {
    const g = nodeEls.get(n.id);
    const pick = () => {
      stopArch();
      playBtn.classList.remove("is-active");
      pauseBtn.classList.add("is-active");
      nodeEls.forEach((ng, key) => ng.classList.toggle("is-active", key === n.id));
      ball.setAttribute("cx", n.cx);
      ball.setAttribute("cy", n.cy - 18);
      dLabel.textContent = "Component · " + n.label;
      dText.textContent = n.desc;
    };
    g.addEventListener("click", pick);
    g.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        pick();
      }
    });
  });

  showStep(0);
  if (!motion.matches) startWorkflow();
  return box;
}

function buildUmpire(u) {
  const card = el("div", "umpire-card");
  card.append(el("div", "eyebrow", "Interactive example · sample data"));
  card.append(el("h3", "", u.sample));
  card.append(el("p", "", u.intro));
  const meta = el("div", "umpire-meta");
  u.meta.forEach(([k, v]) => {
    const d = el("div");
    d.append(el("small", "", k), el("span", "", v));
    meta.append(d);
  });
  const choice = el("div", "choice");
  const status = el("div");
  status.setAttribute("role", "status");

  function resetUmpire() {
    choice.replaceChildren();
    status.replaceChildren();
    u.choices.forEach(([label, verdict, note, tone]) => {
      const btn = el("button", "", label);
      btn.onclick = () => {
        status.replaceChildren();
        status.append(el("div", "umpire-board is-" + tone, verdict));
        const p = el("p", "", note);
        p.style.marginTop = "10px";
        status.append(p);
        const again = el("button", "", "Reset example");
        again.onclick = resetUmpire;
        choice.replaceChildren(again);
        again.focus({ preventScroll: true });
      };
      choice.append(btn);
    });
  }
  resetUmpire();
  card.append(meta, choice, status);
  return card;
}

function details(index, inMovie = false, trigger = null) {
  stopArch();
  lastTrigger = trigger;
  fromMovie = inMovie && !paused;
  if (current >= 0) pause(true);
  const job = projects[index];
  const otherIndex = index === 0 ? 1 : 0;
  const other = projects[otherIndex];

  $("#caseEyebrow").textContent = job.innings;
  const root = $("#caseContent");
  root.replaceChildren();

  // Case Study Hero
  const hero = el("div", "case-hero");
  const title = el("h2", "", job.title);
  title.id = "caseTitle";
  hero.append(title, el("div", "stack", job.category));
  if (job.badge) hero.append(el("div", "sih-badge", job.badge));
  hero.append(el("p", "", job.intro));
  root.append(hero);

  // 01 & 02 side by side
  const two = el("div", "case-two");
  const s1 = sectionBlock("01", "Match Context");
  s1.append(el("p", "", job.context));
  const s2 = sectionBlock("02", "The Game Plan");
  s2.append(el("p", "", job.gamePlan));
  two.append(s1, s2);
  root.append(two);

  // 03 My Role
  const s3 = sectionBlock("03", "My Role");
  s3.append(el("p", "", job.role));
  root.append(s3);

  // 04 Playing XI
  const s4 = sectionBlock("04", "Playing XI");
  const xi = el("div", "xi-grid");
  job.playingXI.forEach(([tech, purpose]) => {
    const item = el("div", "xi-item");
    item.append(el("strong", "", tech), el("span", "", purpose));
    xi.append(item);
  });
  s4.append(xi);
  root.append(s4);

  // 05 Innings Highlights
  const s5 = sectionBlock("05", "Innings Highlights");
  const ul = el("ul", "showcase-list");
  job.highlights.forEach((h) => ul.append(el("li", "", h)));
  s5.append(ul);
  root.append(s5);

  // 06 Match Analysis (Interactive Architecture)
  const s6 = sectionBlock("06", "Match Analysis · System Architecture");
  s6.append(el("p", "", "Select any component or play the workflow to follow the data path."));
  s6.append(buildArchDiagram(job.arch));
  root.append(s6);

  // 07 Match Result (omits unverified Turning Point per brief)
  const s7 = sectionBlock("07", "Match Result");
  s7.append(el("p", "", job.result));
  root.append(s7);

  // 08 Match Replay (lazy video preview)
  const s8 = sectionBlock("08", "Match Replay");
  const replay = el("div", "replay-wrap");
  const rv = document.createElement("video");
  rv.controls = true;
  rv.muted = true;
  rv.playsInline = true;
  rv.preload = "none";
  rv.poster = job.poster;
  rv.src = chapters[job.clip] + "." + primaryExt;
  replay.append(rv);
  s8.append(replay);
  root.append(s8);

  // 09 Third Umpire Review
  const s9 = sectionBlock("09", "Third Umpire Review");
  s9.append(buildUmpire(job.umpire));
  root.append(s9);

  // 10 Next Innings
  const nextBar = el("div", "case-next");
  const backBtn = el("button", "outline", "Back to Scorecard");
  backBtn.onclick = () => {
    modal.close();
    $("#projects").scrollIntoView({ behavior: motion.matches ? "instant" : "smooth" });
  };
  const nextBtn = el("button", "solid-ink", "Next Innings: " + other.title);
  nextBtn.onclick = () => details(otherIndex, inMovie, trigger);
  nextBar.append(backBtn, nextBtn);
  root.append(nextBar);

  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  syncAudio();
}

$("#case").onclick = (e) => details(current - 1, true, e.currentTarget);
all("[data-case]").forEach(
  (b) => (b.onclick = (e) => details(+b.dataset.case, false, e.currentTarget)),
);
$("#close").onclick = () => modal.close();
const backScorecardBtn = $("#backScorecard");
if (backScorecardBtn) {
  backScorecardBtn.onclick = () => {
    modal.close();
    $("#projects").scrollIntoView({ behavior: motion.matches ? "instant" : "smooth" });
  };
}
modal.addEventListener("click", (e) => {
  if (e.target === modal) {
    const b = modal.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
      modal.close();
  }
});
modal.addEventListener("close", () => {
  stopArch();
  if (fromMovie && current > 0) pause(false);
  fromMovie = false;
  if (lastTrigger && document.contains(lastTrigger)) {
    lastTrigger.focus({ preventScroll: true });
  }
  lastTrigger = null;
  syncAudio();
});

document.addEventListener("keydown", (e) => {
  if (modal.open || e.target.closest("input,textarea,select")) return;
  if (e.key === "Escape") {
    if (current >= 0) reset(true);
    navState(false);
  } else if (e.code === "Space" && current >= 0 && !toggle.hidden && !e.target.closest("button,a")) {
    e.preventDefault();
    pause(!paused);
  } else if ((e.key === "m" || e.key === "M") && !e.ctrlKey && !e.metaKey && !e.altKey) {
    toggleSound();
  } else if (current >= 0 && e.key === "ArrowRight" && current < 2) {
    start(current + 1);
  } else if (current >= 0 && e.key === "ArrowLeft" && current > 0) {
    start(current - 1);
  }
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden && current >= 0) pause(true);
  syncAudio();
});

new IntersectionObserver(
  ([entry]) => {
    if (entry.intersectionRatio < 0.28 && current >= 0) pause(true);
    syncAudio();
  },
  { threshold: [0, 0.28, 0.5] },
).observe(stage);
