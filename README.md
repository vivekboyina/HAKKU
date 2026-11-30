
# 🛡️ HAKKU

### Your Voice. Your Rights. Your HAKKU.

A voice-first AI-powered legal awareness assistant designed to make Indian rights and legal information accessible to everyday citizens.

**Scaler × Wispr Flow Hackathon 2026 — Round 2**

**Theme:** Everyday Access for All

---

## 🌐 Live Demo

- **Live Application:** https://hakku-53ot.onrender.com/
- **GitHub Repository:** https://github.com/vivekboyina/HAKKU
- **YouTube Demo:** Coming soon

The live application is hosted on Render's free tier. The first request may take longer if the server is inactive.

---

## 🚀 Quick Start — Docker

HAKKU is designed to launch without requiring any secret API keys.

### Prerequisites

- Docker
- Docker Compose

### Start the application

Clone the repository:

```bash
git clone https://github.com/vivekboyina/HAKKU.git
cd HAKKU
```

Run:

```bash
docker compose up --build
```

Open the application:

**http://localhost:3000**

### No API key required for startup

The main application and self-guided legal tools are designed to work without a `.env` file or secret API keys.

AI-powered chat requires a Groq API key. If no key is configured, the application displays a configuration message.

### Optional: Enable AI chat

Copy the root `.env.example` file to `.env`.

Configure:

```env
GROQ_API_KEY=your_groq_api_key
```

Restart the application:

```bash
docker compose up --build
```

Get a Groq API key at:

https://console.groq.com/keys

Never commit your actual API key to GitHub.

### Stop the application

```bash
docker compose down
```

---

## 🎯 The Problem

Many Indian citizens struggle to understand their rights when dealing with consumer disputes, police interactions, financial agreements and other everyday legal situations.

Existing legal information is often:

- Difficult to understand.
- Scattered across government websites.
- Written using complicated legal terminology.
- Difficult to access during urgent situations.
- Inaccessible to people who face reading or typing barriers.

HAKKU aims to make legal awareness more accessible through natural voice conversations.

---

## 💡 The Solution

HAKKU allows users to explain their situation by speaking naturally instead of searching through complicated legal documents or filling out multiple forms.

The assistant provides:

- Practical next steps.
- Relevant legal information.
- Official legal source references.
- Evidence preservation guidance.
- Contextual follow-up conversations.
- Complaint drafting assistance.
- Self-guided legal workflows.

HAKKU focuses on helping people understand their options before, during and after difficult situations.

---

## ✨ Key Features

| Feature | Description |
|---|---|
| Voice Input | Speak questions naturally using a microphone |
| AI Assistant | Genuine AI responses powered by Groq |
| Voice Output | Listen to AI-generated guidance |
| Audio Controls | Play, pause, resume, stop and restart |
| Legal RAG | Retrieves relevant records from a local legal knowledge base |
| Official References | Links to relevant official legal documents |
| Conversation Memory | Understands contextual follow-up questions |
| Complaint Drafting | Helps prepare editable complaint drafts |
| Guided Workflows | Before, During and After assistance |
| Markdown Rendering | Readable and structured AI responses |
| Responsive Interface | Designed for desktop and mobile browsers |

### Language Support

English is the primary tested language for the Round 2 prototype.

Telugu and Tanglish options are experimental. More reliable regional-language support is planned for future development.

---

## 🎙️ Voice-First Experience

The primary interaction with HAKKU is through voice.

1. Open the application.
2. Select English.
3. Activate the microphone.
4. Explain your situation naturally.
5. Receive AI-powered legal awareness guidance.
6. Listen to the response.
7. Ask follow-up questions using voice.

### Example Conversation

**User:**

I bought a defective mobile phone, but the shopkeeper is refusing to give me a refund. What are my rights?

**HAKKU:**

Provides practical consumer complaint guidance and relevant official references.

**User:**

What if I don't have the original purchase bill?

**HAKKU:**

Uses the previous conversation context to explain alternative evidence and possible next steps.

---

## 🔄 Before, During & After

### BEFORE — Prevention

Understand your rights before making important decisions.

- Vehicle purchases.
- Rental agreements.
- Consumer purchases.
- Document verification.
- Hidden charges.

### DURING — Guidance

Understand your options during difficult situations.

- Police interactions.
- Consumer disputes.
- Institutional interactions.
- Evidence preservation.
- Immediate safety guidance.

### AFTER — Resolution

Understand possible next steps after an incident.

- Complaint preparation.
- Consumer grievance guidance.
- Evidence organization.
- Legal aid information.
- Official authority references.

---

## 👥 Target Users

HAKKU is designed for everyday Indian citizens, including:

- Students.
- Consumers and online shoppers.
- Tenants.
- Vehicle buyers.
- Employees and job seekers.
- People unfamiliar with legal procedures.
- Individuals who face reading or typing barriers.

The initial focus is on English-speaking users, with planned expansion into Telugu, Tanglish and other Indian languages.

---

## 🏗️ Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Python |
| AI Provider | Groq |
| AI Model | GPT-OSS 120B |
| Legal Retrieval | Lightweight local RAG |
| Knowledge Storage | JSON |
| Voice Recognition | Web Speech API / Groq Whisper |
| Voice Output | Web Speech Synthesis API |
| Containerization | Docker and Docker Compose |
| Hosting | Render |
| Version Control | Git and GitHub |
| Testing | Python unittest |

---

## ⚙️ System Architecture

    User Voice / Text
            |
            v
    React Frontend
            |
            v
    Python Backend
            |
            v
    Local Legal Knowledge Retrieval
            |
            v
    Relevant Legal Context + Conversation History
            |
            v
    Groq AI (GPT-OSS 120B)
            |
            v
    Reference Validation
            |
            v
    Formatted Response + Voice Playback

The retrieval system selects a small number of relevant legal records rather than sending the complete knowledge database with every AI request.

This helps reduce unnecessary token usage and improves source transparency.

---

## 🔌 Dependencies & Fallback Strategy

HAKKU uses external services selectively to reduce operating costs and dependency risks.

| Dependency | Purpose | Fallback |
|---|---|---|
| Groq | AI response generation | Self-guided legal tools remain available |
| GPT-OSS 120B | Conversational reasoning | Configurable compatible AI provider |
| Browser Speech API | Voice recognition | Text input |
| Groq Whisper | Optional cloud transcription | Browser speech recognition or text |
| Speech Synthesis | Audio playback | Written responses |
| Render | Public hosting | Local Docker deployment |
| Local JSON knowledge base | Legal retrieval | No external database service required |

If AI services become unavailable or expensive, HAKKU can continue offering its existing self-guided legal workflows.

The configurable AI provider architecture also allows compatible alternatives to be evaluated in future versions.

---

## 📁 Project Structure

    HAKKU/
    ├── backend/
    │   ├── knowledge/
    │   ├── config.py
    │   ├── conversations.py
    │   ├── provider.py
    │   ├── server.py
    │   └── .env.example
    ├── frontend/
    │   ├── src/
    │   ├── public/
    │   └── package.json
    ├── tests/
    ├── pitch-deck/
    ├── Dockerfile
    ├── docker-compose.yml
    ├── .dockerignore
    ├── .env.example
    ├── .gitignore
    ├── README.md
    ├── TESTING.md
    └── DEMO_SCRIPT.md

---

## 💻 Local Development Without Docker

### Prerequisites

- Python 3.13
- Node.js 22 or newer
- npm
- Optional Groq API key
- Browser with microphone permissions

### Terminal 1 — Backend

```powershell
cd backend
py .\server.py
```

The backend runs on:

http://localhost:8787

To enable AI chat and verify live generation:

```powershell
py .\server.py --prompt-key --check-ai --serve
```

Enter your Groq API key privately when prompted.

Stop any previously running backend before executing this command.

### Terminal 2 — Frontend

From the project root:

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

Open:

http://localhost:5173

Allow microphone permissions when prompted.

---

## 📚 Legal Knowledge

HAKKU uses a curated local knowledge base containing selected Indian legal provisions, applicability information and official source links.

Selected coverage includes:

- Bharatiya Nyaya Sanhita (BNS).
- Bharatiya Nagarik Suraksha Sanhita (BNSS).
- Constitution of India.
- Consumer protection laws.
- Police complaint procedures.
- Legal aid.
- Emergency assistance.

The knowledge base is intentionally limited for the prototype.

It does not comprehensively cover all Indian legislation, state amendments, historical laws or judicial decisions.

Official references improve transparency but do not guarantee that every AI-generated legal interpretation is correct.

---

## 🔒 Privacy & Security

- API credentials are handled server-side.
- Secret keys must never be committed to GitHub.
- Conversations are temporarily stored in server memory.
- Users should avoid sharing sensitive personal information.
- Recent conversation context is sent to the configured AI provider.
- Cloud transcription sends audio to the configured speech provider.
- HAKKU does not automatically submit complaints.
- Conversation history may be lost when the server restarts.

This is a hackathon prototype, not a production-grade legal service.

---

## 🧪 Testing

Run backend tests from the project root:

```powershell
py -m unittest discover -s tests -v
```

Build the frontend:

```powershell
cd frontend
npm.cmd ci
npm.cmd run build
```

### Manual Testing

- Application startup without API keys.
- Docker startup on port 3000.
- English voice input.
- Genuine AI response generation.
- Contextual follow-up questions.
- Legal knowledge retrieval.
- Official source references.
- Audio playback controls.
- Conversation history.
- Error handling.

Live AI testing requires a configured Groq API key.

See `TESTING.md` for additional testing procedures.

---

## 📈 Launch Plan

### Phase 1 — Initial Users

- Introduce HAKKU to students and local consumers.
- Collect feedback on common legal-awareness questions.
- Test voice accessibility and response usefulness.

### Phase 2 — Regional Expansion

- Improve Telugu and Tanglish support.
- Expand frequently requested legal topics.
- Conduct legal accuracy reviews.
- Collaborate with campus legal-awareness communities.

### Phase 3 — Wider Accessibility

- Support additional Indian languages.
- Introduce document assistance.
- Expand verified legal knowledge.
- Explore partnerships with legal-aid organizations and civic communities.

---

## 🗺️ Development Roadmap

### Round 2 Prototype

- [x] Groq-powered AI conversations
- [x] English voice input
- [x] Contextual follow-up questions
- [x] Local legal knowledge retrieval
- [x] Official source references
- [x] Voice output
- [x] Audio playback controls implemented
- [x] Before, During and After workflows
- [x] GitHub repository
- [x] Public Render deployment
- [ ] Final Docker startup verification
- [ ] Final playback verification

### Future Development

- [ ] Reliable Telugu and Tanglish responses
- [ ] Automatic language detection
- [ ] Expanded verified legal knowledge
- [ ] Improved legal accuracy validation
- [ ] Public API rate limiting
- [ ] Additional Indian languages
- [ ] Document scanning and OCR
- [ ] Persistent case management
- [ ] Legal-aid partnerships

---

## 🌍 Vision

To make legal awareness accessible to every Indian citizen, regardless of language, technical knowledge or familiarity with the legal system.

HAKKU aims to help citizens understand their rights, make informed decisions and take appropriate next steps with greater confidence.

---

## ⚠️ Disclaimer

HAKKU is an experimental AI-powered legal-awareness assistant.

It is not a lawyer, does not provide formal legal representation and is not a substitute for professional legal advice.

AI-generated responses may contain inaccurate or incomplete information. Important legal information should be verified with official authorities or qualified advocates.

---

## 🏆 Hackathon

**Scaler × Wispr Flow Hackathon 2026**

**Round:** 2

**Theme:** Everyday Access for All

HAKKU demonstrates how voice-first technology can reduce barriers to accessing everyday legal information.

---

## 👨‍💻 Developer

**Vivek Boyina**

GitHub: https://github.com/vivekboyina

---

### Know Your Rights. Speak With Confidence.
