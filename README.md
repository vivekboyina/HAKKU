
# 🛡️ HAKKU

### Your Voice. Your Rights. Your HAKKU.

A voice-first AI-powered legal awareness assistant designed to make Indian rights and legal information more accessible to everyday citizens.

**Scaler × Wispr Flow Hackathon 2026 — Round 2**

**Theme:** Everyday Access for All

---

## 🌐 Live Demo

- Live Application: Coming soon
- YouTube Demonstration: Coming soon
- GitHub: https://github.com/vivekboyina/HAKKU

---

## 🎯 The Problem

Many Indian citizens struggle to understand their rights when dealing with consumer disputes, police interactions, financial agreements and everyday legal situations.

Legal information is often scattered, complicated and difficult to understand.

HAKKU aims to bridge this gap by allowing people to explain their situation naturally through voice and receive practical legal awareness and guidance.

---

## 💡 Our Solution

HAKKU is an AI-powered conversational assistant that helps citizens understand their rights before, during and after difficult situations.

Instead of searching through complicated legal documents, users can simply speak their questions.

HAKKU provides:

- Practical next steps
- Relevant legal information
- Official source references
- Evidence preservation guidance
- Contextual follow-up conversations
- Self-guided legal tools

---

## ✨ Key Features

| Feature | Description |
|---|---|
| Voice Input | Ask questions naturally using speech |
| AI Chat | Genuine AI responses powered by Groq |
| Voice Output | Listen to AI-generated guidance |
| Audio Controls | Play, pause, resume, stop and restart playback |
| Legal RAG | Retrieves relevant information from a local legal knowledge base |
| Official References | Links to relevant official legal documents |
| Conversation Memory | Maintains context across follow-up questions |
| Guided Workflows | Before, During and After assistance |
| Multilingual Interface | English, Telugu and Tanglish options |
| Responsive UI | Designed for desktop and mobile browsers |

English is the primary tested language for the Round 2 prototype. Telugu and Tanglish response reliability is under development.

---

## 🔄 Before, During & After

### BEFORE — Prevention

Understand your rights before making important decisions.

- Vehicle purchases
- Rental agreements
- Consumer purchases
- Document verification
- Hidden charges

### DURING — Guidance

Understand practical options during difficult situations.

- Police interactions
- Consumer disputes
- Institutional interactions
- Evidence preservation
- Immediate safety guidance

### AFTER — Resolution

Understand possible next steps after an incident.

- Complaint preparation
- Consumer grievance guidance
- Evidence organization
- Legal aid information
- Official authority references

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
| Version Control | Git and GitHub |
| Testing | Python unittest |

---

## ⚙️ System Architecture

User Voice / Text
        ↓
React Frontend
        ↓
Python Backend
        ↓
Legal Knowledge Retrieval
        ↓
Relevant Legal Context + Conversation History
        ↓
Groq AI — GPT-OSS 120B
        ↓
Reference Validation
        ↓
Formatted Response + Voice Playback

The system retrieves a limited number of relevant legal records instead of sending the entire knowledge database with every request.

---

## 📁 Project Structure

    HAKKU/
    ├── backend/
    │   ├── knowledge/
    │   ├── config.py
    │   ├── conversations.py
    │   ├── legal_knowledge.py
    │   ├── provider.py
    │   ├── server.py
    │   └── .env.example
    ├── frontend/
    │   ├── src/
    │   ├── public/
    │   └── package.json
    ├── tests/
    ├── pitch-deck/
    ├── README.md
    ├── TESTING.md
    └── DEMO_SCRIPT.md

---

## 🚀 Run Locally

### Prerequisites

- Python 3.13
- Node.js 22 or newer
- npm
- Groq API key
- Internet connection
- Browser with microphone permissions

Get a Groq API key:

https://console.groq.com/keys

### 1. Clone the repository

```bash
git clone https://github.com/vivekboyina/HAKKU.git
cd HAKKU
```

### 2. Start the backend

Open PowerShell or Command Prompt:

```powershell
cd backend
py .\server.py --prompt-key --check-ai --serve
```

Enter your Groq API key privately when prompted.

Backend:

http://localhost:8787

### 3. Start the frontend

Open another terminal from the project root:

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

### 4. Open HAKKU

http://localhost:5173

Allow microphone permissions to use voice input.

---

## 📚 Legal Knowledge

HAKKU uses a curated local knowledge base containing selected Indian legal provisions, applicability information and official source links.

Coverage includes selected provisions and assistance mechanisms relating to:

- Bharatiya Nyaya Sanhita (BNS)
- Bharatiya Nagarik Suraksha Sanhita (BNSS)
- Constitution of India
- Consumer Protection Act
- Emergency assistance
- Legal aid

The knowledge base is limited and does not comprehensively cover every Indian law, state amendment or judicial decision.

Source references improve transparency but do not guarantee that every AI-generated legal interpretation is correct.

---

## 🔒 Privacy & Security

- API credentials are handled server-side.
- Real API keys must never be committed to GitHub.
- Conversations are stored temporarily in server memory.
- Users are encouraged to avoid sharing sensitive personal information.
- Recent conversation context is sent to the configured AI provider.
- Cloud transcription sends audio to the configured speech provider.
- HAKKU does not automatically submit legal complaints.

---

## 🧪 Testing

Run the automated backend tests from the project root:

```powershell
py -m unittest discover -s tests -v
```

Build the frontend:

```powershell
cd frontend
npm.cmd run build
```

Live testing requires a configured Groq API key.

See TESTING.md for additional testing procedures.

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
- [ ] Public deployment
- [ ] Final playback validation

### Future Development

- [ ] Reliable Telugu and Tanglish conversations
- [ ] Automatic language detection
- [ ] Expanded verified legal knowledge
- [ ] Improved legal accuracy validation
- [ ] Additional Indian languages
- [ ] Document scanning and OCR
- [ ] Personalized legal checklists
- [ ] Persistent case management
- [ ] Legal aid partnerships

---

## 🌍 Our Vision

To make legal awareness accessible to every Indian citizen, regardless of language, technical knowledge or familiarity with the legal system.

HAKKU aims to help people make informed decisions, understand their rights and take appropriate next steps with greater confidence.

---

## ⚠️ Disclaimer

HAKKU is an experimental legal-awareness assistant, not a lawyer or a substitute for professional legal advice.

AI-generated responses may contain errors or incomplete information. Users should verify important legal information with official authorities or qualified advocates.

---

## 👨‍💻 Developer

**Vivek Boyina**

Built for the Scaler × Wispr Flow Hackathon 2026.

GitHub: https://github.com/vivekboyina

---

### Know Your Rights. Speak With Confidence.
