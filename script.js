// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Theme toggle (Dark default, Light editorial toggle)
const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");
const savedTheme = localStorage.getItem("portfolio-theme");
if (savedTheme === "light" || savedTheme === "dark") {
  root.setAttribute("data-theme", savedTheme);
}

themeToggle.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  localStorage.setItem("portfolio-theme", next);
});

// Mobile navigation toggle
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// Project filtering
const filterBtns = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const filter = btn.dataset.filter;

    projectCards.forEach((card) => {
      const categories = (card.dataset.category || "").split(" ");
      const show = filter === "all" || categories.includes(filter);
      card.classList.toggle("hidden", !show);
    });
  });
});

// Project Architecture Modal
const PROJECT_DETAILS = {
  weather: {
    tag: "Explainable ML · Time-Series",
    title: "Weather Forecast Reliability & Error Risk Analyzer",
    tech: "Python · Pandas · XGBoost · SHAP · FastAPI · Open-Meteo API · Meteostat",
    bullets: [
      "Built a data pipeline that compares past temperature forecasts with observed weather, calculates the error, and flags unusually large errors using thresholds set for each city and season.",
      "Trained an XGBoost classifier on weather and time-based features to predict when a forecast is likely to be off; evaluated on later, held-out dates using precision, recall, F1-score, and average precision.",
      "Used SHAP to explain what drives each prediction, and built a FastAPI dashboard for risk checks, historical verification, station maps, and what-if weather scenarios."
    ]
  },
  agri: {
    tag: "Computer Vision · FAISS · Gemini API",
    title: "AI Smart Agriculture: Plant Health Decision Support System",
    tech: "Python · PyTorch · ResNet50 · Grad-CAM · FastAPI · FAISS · Gemini API",
    bullets: [
      "Fine-tuned a ResNet50 model to classify plant diseases across multiple classes, displaying top 3 predictions with confidence scores and Grad-CAM heatmaps.",
      "Integrated live weather data and rule-based environmental risk checks so results include prioritized actions and monitoring items.",
      "Added similar-image search with FAISS, a Gemini-based farming assistant, and support for English, Hindi, and Marathi in the FastAPI app."
    ]
  },
  campusai: {
    tag: "Ongoing · Semantic Similarity & Ranking",
    title: "CampusAI: AI-Powered Campus Platform",
    tech: "AI/ML · Semantic Similarity · Skill-Based Ranking · Automated Testing",
    bullets: [
      "Working on an AI-powered campus platform that matches students with projects, runs automated testing, and recommends learning resources.",
      "Building the recommendation engine using semantic similarity and skill-based ranking to suggest relevant project matches."
    ]
  },
  firebird: {
    tag: "Six-Month Internship · AR/VR",
    title: "Interactive AR/VR Applications — FirebirdVR",
    tech: "Unity · Blender · AR/VR Development · Testing & Debugging",
    bullets: [
      "Completed a six-month internship at FirebirdVR.",
      "Helped develop, test, and debug interactive AR/VR applications using Unity and Blender."
    ]
  }
};

const modal = document.getElementById("projectModal");
const modalBackdrop = document.getElementById("modalBackdrop");
const modalClose = document.getElementById("modalClose");
const modalTag = document.getElementById("modalTag");
const modalTitle = document.getElementById("modalTitle");
const modalTech = document.getElementById("modalTech");
const modalBullets = document.getElementById("modalBullets");

function openProjectModal(key) {
  const data = PROJECT_DETAILS[key];
  if (!data) return;
  modalTag.textContent = data.tag;
  modalTitle.textContent = data.title;
  modalTech.textContent = data.tech;
  modalBullets.innerHTML = data.bullets.map((b) => `<li>${b}</li>`).join("");
  modal.hidden = false;
}

function closeProjectModal() {
  modal.hidden = true;
}

document.querySelectorAll(".open-modal").forEach((btn) => {
  btn.addEventListener("click", () => openProjectModal(btn.dataset.project));
});
modalBackdrop.addEventListener("click", closeProjectModal);
modalClose.addEventListener("click", closeProjectModal);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modal.hidden) closeProjectModal();
});

// =========================================================================
// Client-Side RAG + LangGraph Portfolio Assistant
// =========================================================================
const KNOWLEDGE_CHUNKS = [
  {
    id: "chunk-rag-genai",
    source: "Skills · NLP & Generative AI",
    keywords: ["rag", "langchain", "langgraph", "llm", "llms", "embeddings", "semantic", "similarity", "hugging face", "generative", "nlp", "faiss", "gemini"],
    text: "Siddhi works with NLP and Generative AI technologies including Embeddings, Semantic Similarity, RAG (Retrieval-Augmented Generation), LLMs, Hugging Face, LangChain, and LangGraph (Basics). She has applied semantic similarity in CampusAI and FAISS + Gemini API in her AI Smart Agriculture system."
  },
  {
    id: "chunk-weather",
    source: "Project · Weather Risk Analyzer",
    keywords: ["weather", "forecast", "reliability", "error", "risk", "xgboost", "shap", "fastapi", "open-meteo", "meteostat", "pandas", "temperature", "explainable"],
    text: "Weather Forecast Reliability & Error Risk Analyzer (Python, Pandas, XGBoost, SHAP, FastAPI, Open-Meteo API, Meteostat): Compares past temperature forecasts with observed weather, flags large city/season errors, trains an XGBoost classifier tested on held-out dates (precision, recall, F1-score, average precision), and uses SHAP + FastAPI for risk checks and what-if scenarios."
  },
  {
    id: "chunk-agri",
    source: "Project · AI Smart Agriculture",
    keywords: ["agriculture", "plant", "disease", "resnet50", "pytorch", "grad-cam", "faiss", "gemini", "hindi", "marathi", "english", "vision", "cnn"],
    text: "AI Smart Agriculture: Plant Health Decision Support System (Python, PyTorch, ResNet50, FastAPI, FAISS, Gemini API): Fine-tuned ResNet50 for plant disease classification with top-3 predictions, confidence scores, and Grad-CAM heatmaps. Includes live weather risk checks, FAISS similar-image search, a Gemini farming assistant, and English/Hindi/Marathi support."
  },
  {
    id: "chunk-campusai",
    source: "Project · CampusAI (Ongoing)",
    keywords: ["campusai", "campus", "ongoing", "matching", "recommendation", "ranking", "semantic", "testing"],
    text: "CampusAI (AI/ML Developer, Ongoing): Building the recommendation side of an AI-powered campus platform that matches students with projects, runs automated testing, and recommends learning resources using semantic similarity and skill-based ranking."
  },
  {
    id: "chunk-education",
    source: "Education & Academics",
    keywords: ["education", "college", "wadia", "meswcoe", "sgpa", "marks", "percentage", "hsc", "ssc", "degree", "pune", "2027", "academic"],
    text: "Siddhi is pursuing a Bachelor of Engineering in Computer Engineering at Modern Education Society's Wadia College of Engineering, Pune (2023–2027) with SGPAs: First Year 9.91, Second Year 9.54, Third Year 9.78. Previously: Nowrosjee Wadia College (HSC 84.17%, 2022–2023) and St. Mira's English Medium Secondary School (SSC 93.60%, 2020–2021)."
  },
  {
    id: "chunk-experience",
    source: "Experience & Leadership",
    keywords: ["experience", "intern", "internship", "firebirdvr", "ar", "vr", "unity", "blender", "assistant", "csi", "secretary", "leadership"],
    text: "Experience: AR/VR Development Intern at FirebirdVR (six-month internship) developing, testing, and debugging interactive AR/VR apps with Unity and Blender; Academic Technical Assistant for the Dept. of Computer Engineering. Leadership: Secretary of the Computer Society of India (CSI) Student Chapter, MESWCOE."
  },
  {
    id: "chunk-skills-core",
    source: "Skills · ML, Analytics & Certs",
    keywords: ["skills", "python", "c++", "sql", "pytorch", "scikit-learn", "numpy", "pandas", "matplotlib", "seaborn", "certifications", "udemy", "bootcamp"],
    text: "Technical Stack: Python, C++, SQL, HTML, CSS; Core CS (OOP, DSA, DBMS); Data Analytics (NumPy, Pandas, Matplotlib, Seaborn, EDA); ML/DL (PyTorch, scikit-learn, XGBoost, SHAP, CNNs, Transfer Learning). Certifications: Machine Learning A–Z (Udemy, 2026), The AI Engineer Course 2026, PyTorch for Deep Learning Bootcamp, Unity Essentials & Junior Programmer."
  },
  {
    id: "chunk-contact",
    source: "Contact Information",
    keywords: ["contact", "email", "phone", "hire", "location", "pune", "reach", "github", "linkedin"],
    text: "Contact Siddhi Gundecha in Pune, India via email at siddhigundecha07@gmail.com or phone at +91-8975790974."
  }
];

const ragForm = document.getElementById("ragForm");
const ragInput = document.getElementById("ragInput");
const ragMessages = document.getElementById("ragMessages");
const ragChunks = document.getElementById("ragChunks");
const ragLatency = document.getElementById("ragLatency");

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1);
}

function retrieveChunksLocal(query, topK = 3) {
  const qTokens = tokenize(query);
  const scored = KNOWLEDGE_CHUNKS.map((chunk) => {
    const chunkTextLower = chunk.text.toLowerCase();
    let hits = 0;

    qTokens.forEach((tok) => {
      if (chunk.keywords.some((kw) => kw.includes(tok) || tok.includes(kw))) {
        hits += 2.2;
      } else if (chunkTextLower.includes(tok)) {
        hits += 1;
      }
    });

    const norm = Math.max(1, Math.sqrt(qTokens.length) * 2.4);
    const score = Math.min(0.98, +(hits / norm).toFixed(2));
    return { source: chunk.source, score, content: chunk.text };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK);
}

function appendMessage(role, html) {
  const wrapper = document.createElement("div");
  wrapper.className = `rag-msg ${role === "user" ? "rag-user" : "rag-bot"}`;
  wrapper.innerHTML = `
    <div class="rag-avatar">${role === "user" ? "You" : "AI"}</div>
    <div class="rag-bubble">${html}</div>
  `;
  ragMessages.appendChild(wrapper);
  ragMessages.scrollTop = ragMessages.scrollHeight;
}

function renderSources(chunks) {
  ragChunks.innerHTML = chunks
    .map(
      (c) => `
      <div class="chunk-item">
        <div class="chunk-item-head">
          <span>${escapeHtml(c.source)}</span>
          <span>score: ${Number(c.score).toFixed(2)}</span>
        </div>
        <div>${escapeHtml(c.content)}</div>
      </div>`
    )
    .join("");
}

async function askAssistant(query) {
  ragLatency.textContent = "Thinking...";

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query })
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();

    renderSources(data.chunks || []);
    ragLatency.textContent = `${data.latency_ms} ms`;
    appendMessage("bot", escapeHtml(data.answer).replace(/\n/g, "<br>"));
  } catch (_err) {
    // Fallback if opened as a static file without the FastAPI server
    const topChunks = retrieveChunksLocal(query, 3);
    renderSources(topChunks);
    const best = topChunks[0];
    const reply =
      !best || best.score < 0.15
        ? "I couldn't find a strong match in Siddhi's resume for that question. Try asking about her projects, skills, SGPA, or internships."
        : best.content;
    ragLatency.textContent = "Static fallback";
    appendMessage("bot", escapeHtml(reply));
  }
}

ragForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const query = ragInput.value.trim();
  if (!query) return;
  ragInput.value = "";
  appendMessage("user", escapeHtml(query));
  await askAssistant(query);
});

document.querySelectorAll(".prompt-chip").forEach((chip) => {
  chip.addEventListener("click", async () => {
    const query = chip.dataset.query;
    appendMessage("user", escapeHtml(query));
    await askAssistant(query);
  });
});

// Contact form
const contactForm = document.getElementById("contactForm");
const contactStatus = document.getElementById("contactStatus");

contactForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(contactForm);
  const name = data.get("name");
  const email = data.get("email");
  const message = data.get("message");

  const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
  const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
  window.location.href = `mailto:siddhigundecha07@gmail.com?subject=${subject}&body=${body}`;
  contactStatus.textContent = "Opening your email client to send the message to siddhigundecha07@gmail.com.";
  contactForm.reset();
});
