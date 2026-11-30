# 🛡️ HAKKU

### Your Voice. Your Rights. Your HAKKU.

A voice-first AI-powered legal awareness assistant designed to make Indian legal information and rights accessible to everyday citizens.

**Scaler × Wispr Flow Hackathon 2026 — Round 2**

**Theme:** Everyday Access for All

![React](https://img.shields.io/badge/React-Frontend-61DAFB)
![Python](https://img.shields.io/badge/Python-Backend-3776AB)
![Groq](https://img.shields.io/badge/Groq-AI-orange)
![Docker](https://img.shields.io/badge/Docker-Verified-2496ED)
![Render](https://img.shields.io/badge/Render-Deployed-46E3B7)
![Status](https://img.shields.io/badge/Status-Working_Prototype-success)

---

## 🌐 Project Links

| Resource | Link |
|---|---|
| Live Application | [Open HAKKU](https://hakku-53ot.onrender.com/) |
| YouTube Demo | [Watch Demo Video](https://youtu.be/4261LSIKe_A) |
| GitHub Repository | [View Source Code](https://github.com/vivekboyina/HAKKU) |

The demonstration video showcases the working local prototype and introduces the public deployment.

The live application is hosted on Render's free tier. Initial requests may take longer after periods of inactivity.

---

## 🎥 Demo Video

[![HAKKU Demo Video](https://img.youtube.com/vi/4261LSIKe_A/0.jpg)](https://youtu.be/4261LSIKe_A)

Click the image above to watch the HAKKU demonstration.

---

## 🚀 Quick Start — Docker

HAKKU supports application startup without requiring secret API keys or a `.env` file.

### Prerequisites

- Docker
- Docker Compose
- Internet connection for the initial build

### Clone the repository

```bash
git clone https://github.com/vivekboyina/HAKKU.git
cd HAKKU
```

### Start the application

```bash
docker compose up --build
```

### Open HAKKU

Visit:

http://localhost:3000

The Docker build and application startup were successfully tested on Windows using Docker Desktop with WSL 2.

### Startup Without API Keys

No API key is required to build or launch the application.

The interface and self-guided legal workflows are designed to remain accessible without AI credentials.

AI-powered conversations require a configured Groq API key. Without one, the application provides a configuration message.

### Optional — Enable AI Conversations

Copy `.env.example` to a new file named `.env` in the project root.

Add your Groq API key:

```env
GROQ_API_KEY=your_groq_api_key
```

Obtain an API key from:

https://console.groq.com/keys

Restart the application:

```bash
docker compose down
docker compose up --build
```

Never upload or commit your actual API key to GitHub.

### Stop the Application

```bash
docker compose down
```

---

## 🎯 Problem Statement

Understanding legal rights can be challenging for ordinary citizens.

People often encounter difficulties when dealing with:

- Consumer disputes.
- Police interactions.
- Rental and financial agreements.
- Defective products.
- Hidden charges.
- Complaint procedures.
- Unfamiliar legal terminology.

Legal information is frequently distributed across multiple sources and can be difficult to understand.

These challenges create additional barriers for people who struggle with reading, typing or navigating complex websites.

HAKKU addresses this problem through an accessible, voice-first experience.

---

## 💡 Proposed Solution

HAKKU enables users to describe everyday legal situations in natural language and receive understandable guidance.

Instead of requiring users to search through lengthy legal documents, HAKKU brings conversational AI, selected legal knowledge and guided workflows into a single interface.

The application helps users:

- Understand their rights.
- Identify possible next steps.
- Find relevant official resources.
- Preserve important evidence.
- Prepare complaint drafts.
- Ask contextual follow-up questions.
- Listen to responses through audio playback.

HAKKU focuses on legal awareness before, during and after difficult situations.

---

## ✨ Key Features

| Feature | Description |
|---|---|
| Voice Input | Ask questions using a microphone |
| AI Assistant | Conversational responses powered by Groq |
| Voice Output | Listen to generated responses |
| Audio Controls | Play, pause, resume, stop and restart |
| Conversation Memory | Context-aware follow-up conversations |
| Legal RAG | Retrieval from a curated local legal knowledge base |
| Official References | Relevant official legal sources when available |
| Reference Validation | Checks generated legal references |
| Complaint Assistance | Generates editable complaint drafts |
| Guided Workflows | Before, During and After assistance |
| Markdown Rendering | Structured and readable responses |
| Multilingual Options | Experimental Telugu and Tanglish support |
| Responsive Interface | Designed for desktop and mobile browsers |
| Docker Support | Reproducible application startup |

---

## 🎙️ Voice-First Experience

Voice is the primary interaction method in HAKKU.

### How It Works

1. Open the application.
2. Select a supported language.
3. Click the microphone button.
4. Describe your situation naturally.
5. Receive AI-generated legal awareness guidance.
6. Listen to the response using audio playback.
7. Continue asking questions within the same conversation.

### Example Conversation

**User:**

I bought a defective mobile phone, but the shopkeeper is refusing to give me a refund. What are my rights?

**HAKKU:**

Provides general consumer grievance guidance, possible next steps and relevant official resources when supported by the knowledge base.

**User:**

What if I don't have the original purchase bill?

**HAKKU:**

Uses the previous conversation context to discuss alternative evidence and possible next steps.

**User:**

Can you draft a complaint letter to the shopkeeper?

**HAKKU:**

Helps prepare an editable complaint draft.

---

## 🔄 Before, During and After

### BEFORE — Prevention

Understand important considerations before making decisions.

- Vehicle purchases.
- Rental agreements.
- Consumer purchases.
- Document verification.
- Hidden charges.
- General rights awareness.

### DURING — Guidance

Explore possible actions when facing difficult situations.

- Police interactions.
- Consumer disputes.
- Institutional interactions.
- Evidence preservation.
- Immediate safety guidance.

### AFTER — Resolution

Explore possible next steps following an incident.

- Complaint preparation.
- Consumer grievance procedures.
- Evidence organization.
- Legal aid information.
- Relevant official authorities.

---

## 👥 Target Users

HAKKU is designed for everyday Indian citizens, especially:

- Students.
- Consumers and online shoppers.
- Tenants.
- Vehicle buyers.
- Employees and job seekers.
- First-time users of legal services.
- Individuals unfamiliar with their legal rights.
- People experiencing reading or typing barriers.

The initial prototype focuses on English-speaking users, with future expansion into regional Indian languages.

---

## 🏗️ Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Python |
| AI Provider | Groq |
| AI Model | OpenAI GPT-OSS 120B |
| Model Identifier | openai/gpt-oss-120b |
| Legal Retrieval | Retrieval-Augmented Generation (RAG) |
| Knowledge Storage | Local JSON files |
| Voice Recognition | Web Speech API / optional Groq Whisper |
| Voice Output | Web Speech Synthesis API |
| Containerization | Docker and Docker Compose |
| Hosting | Render |
| Version Control | Git and GitHub |
| Backend Testing | Python unittest |

---

## ⚙️ System Architecture

```text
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
       Relevant Legal Context
       + Conversation History
                  |
                  v
        Groq AI — GPT-OSS 120B
                  |
                  v
         Reference Validation
                  |
                  v
         Formatted AI Response
                  |
                  v
        Text and Voice Playback
```

The retrieval system selects relevant records from the local legal knowledge base before generating responses.

This approach aims to:

- Improve source transparency.
- Reduce unnecessary token consumption.
- Limit unsupported legal references.
- Improve contextual relevance.
- Reduce dependence on external databases.

---

## 📚 Legal Knowledge Base

HAKKU uses a curated collection of selected Indian legal information and official references.

Selected coverage includes:

- Bharatiya Nyaya Sanhita (BNS).
- Bharatiya Nagarik Suraksha Sanhita (BNSS).
- Constitution of India.
- Consumer protection laws.
- Police complaint procedures.
- Legal aid information.
- Emergency assistance.

### Reference Validation

AI-generated legal references are checked against available legal records.

When necessary, the system permits a limited corrective generation attempt.

If reliable references cannot be established, the assistant aims to provide cautious general guidance rather than inventing legal provisions.

The knowledge base is limited in scope and does not cover every Indian law, state amendment or judicial decision.

Official references do not guarantee that every AI-generated legal interpretation is accurate.

---

## 🌍 Language Support

| Language | Prototype Status |
|---|---|
| English | Primary tested language |
| Telugu | Experimental |
| Tanglish | Experimental |
| Other Indian languages | Planned |

The Round 2 demonstration primarily focuses on English.

Improving regional-language accuracy and accessibility is a major future development goal.

---

## 🔌 Dependencies and Fallback Strategy

| Dependency | Purpose | Fallback |
|---|---|---|
| Groq API | AI conversations | Self-guided legal workflows |
| GPT-OSS 120B | Response generation | Evaluate compatible alternative models |
| Web Speech API | Browser voice input | Manual text input |
| Groq Whisper | Optional cloud transcription | Browser recognition or text |
| Speech Synthesis API | Voice playback | Written responses |
| Render | Public hosting | Local Docker deployment |
| Local JSON Knowledge Base | Legal retrieval | No external database required |

If AI services become unavailable or expensive, the existing guided workflows provide an alternative to AI-generated conversations.

Future versions may evaluate additional AI providers and locally hosted models to reduce external dependency.

---

## 📁 Project Structure

```text
HAKKU/
│
├── backend/
│   ├── knowledge/
│   ├── config.py
│   ├── conversations.py
│   ├── provider.py
│   ├── server.py
│   └── .env.example
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── tests/
├── pitch-deck/
│
├── Dockerfile
├── docker-compose.yml
├── .dockerignore
├── .env.example
├── .gitignore
├── README.md
├── TESTING.md
└── DEMO_SCRIPT.md
```

---

## 💻 Local Development Without Docker

### Requirements

- Python 3.13
- Node.js 22
- npm
- Groq API key for AI conversations
- Browser with microphone support

### Terminal 1 — Backend

From the project root:

```powershell
cd backend
py .\server.py
```

The backend runs at:

http://localhost:8787

To configure the Groq API key privately and verify AI connectivity:

```powershell
py .\server.py --prompt-key --check-ai --serve
```

Stop any previously running backend before executing this command.

### Terminal 2 — Frontend

Open another terminal from the project root:

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

Open:

http://localhost:5173

Allow microphone access when requested by the browser.

---

## ☁️ Public Deployment

HAKKU is deployed on Render.

**Live URL:**

https://hakku-53ot.onrender.com/

### Build Command

```bash
cd frontend && npm ci --include=dev && npm run build
```

### Start Command

```bash
python backend/server.py
```

### Environment Variables

| Variable | Value |
|---|---|
| GROQ_API_KEY | Private Groq API credential |
| AI_MODEL | openai/gpt-oss-120b |
| HOST | 0.0.0.0 |
| NODE_VERSION | 22 |

API credentials are configured privately through the hosting environment.

The public deployment has been manually tested with successful Groq API responses.

If an older browser session experiences issues, try refreshing the page or starting a new browser session.

---

## 🔒 Privacy and Security

- AI credentials are managed by the backend.
- Actual API keys must not be committed to the repository.
- Conversation history is temporarily maintained in server memory.
- Relevant conversation context may be sent to the configured AI provider.
- Optional cloud transcription may transmit audio to the speech provider.
- HAKKU does not automatically submit complaints.
- Conversation history may be lost after server restarts.
- Users should avoid sharing passwords, identification numbers or sensitive personal information.

HAKKU is a hackathon prototype and has not undergone a comprehensive production security audit.

---

## 🧪 Testing

### Backend Tests

From the project root:

```powershell
py -m unittest discover -s tests -v
```

### Frontend Build

```powershell
cd frontend
npm.cmd ci
npm.cmd run build
```

### Docker Verification

```bash
docker compose up --build
```

Open:

http://localhost:3000

### Confirmed Manual Testing

- [x] Docker image build.
- [x] Docker application startup.
- [x] Application access through port 3000.
- [x] Startup without a configured Groq API key.
- [x] Local Groq AI integration.
- [x] English voice interaction.
- [x] Contextual follow-up conversations.
- [x] Public Render deployment.
- [x] Successful hosted Groq API requests.
- [x] Demo video recorded and uploaded.

### Additional Testing Areas

- Legal answer accuracy.
- Citation coverage.
- Regional-language consistency.
- Audio playback controls.
- Missing-key error handling.
- Cross-browser compatibility.
- Public API rate limiting.
- Accessibility testing.

See `TESTING.md` for additional testing procedures.

---

## 📈 Launch Strategy

### Phase 1 — Initial Validation

- Introduce HAKKU to students and local consumers.
- Collect feedback about common legal problems.
- Evaluate voice accessibility.
- Measure response usefulness.
- Identify gaps in the legal knowledge base.

### Phase 2 — Regional Expansion

- Improve Telugu and Tanglish support.
- Expand frequently requested legal topics.
- Conduct legal accuracy reviews.
- Explore collaboration with campus legal-awareness communities.

### Phase 3 — Wider Accessibility

- Introduce additional Indian languages.
- Expand verified legal resources.
- Improve document assistance.
- Explore partnerships with legal-aid organizations.
- Develop more reliable and scalable infrastructure.

---

## 🗺️ Development Roadmap

### Round 2 Prototype

- [x] Voice-first interface.
- [x] Groq-powered conversations.
- [x] Contextual conversation memory.
- [x] Local legal knowledge retrieval.
- [x] Legal reference validation.
- [x] Voice output.
- [x] Audio playback controls implemented.
- [x] Before, During and After workflows.
- [x] Public GitHub repository.
- [x] Public Render deployment.
- [x] Docker startup verification.
- [x] YouTube demonstration.

### Future Development

- [ ] Improved legal reasoning accuracy.
- [ ] More comprehensive legal knowledge.
- [ ] Reliable Telugu and Tanglish responses.
- [ ] Additional Indian languages.
- [ ] Automatic language detection.
- [ ] Document scanning and OCR.
- [ ] Persistent case management.
- [ ] Advanced privacy protections.
- [ ] Public API rate limiting.
- [ ] Professional legal review.
- [ ] Legal-aid partnerships.
- [ ] Production-ready infrastructure.

---

## ⚠️ Current Limitations

HAKKU is a working hackathon prototype, not a finished commercial product.

Current limitations include:

- AI responses may be incomplete or inaccurate.
- Legal knowledge coverage is limited.
- Some generated references may fail validation.
- Regional-language support remains experimental.
- Voice functionality depends on browser support.
- AI conversations require internet access and a configured provider.
- Free-tier hosting may experience cold starts.
- Comprehensive legal and security audits have not yet been completed.

These limitations will guide future development.

---

## 🌍 Our Vision

Legal awareness should not be limited by language, technical knowledge or the ability to understand complicated documents.

HAKKU aims to reduce these barriers by giving citizens an approachable way to understand their rights through natural conversation.

The long-term vision is to create an inclusive legal-awareness platform accessible to people across India.

---

## ⚖️ Disclaimer

HAKKU provides general legal awareness and educational information.

It is not a lawyer, does not provide formal legal representation and is not a substitute for professional legal advice.

AI-generated information may be inaccurate, incomplete or outdated.

Users should verify important legal information with official authorities or qualified legal professionals before taking action.

---

## 🏆 Hackathon Submission

**Event:** Scaler × Wispr Flow Hackathon 2026

**Round:** Round 2

**Theme:** Everyday Access for All

**Project:** HAKKU

**Category:** Voice AI, Accessibility and Legal Awareness

**Submission Resources:**

- GitHub: https://github.com/vivekboyina/HAKKU
- Demo Video: https://youtu.be/4261LSIKe_A
- Live Application: https://hakku-53ot.onrender.com/

HAKKU demonstrates how voice-first technology can reduce barriers to understanding everyday legal information.

---

## 👨‍💻 Developer

**Vivek Boyina**

GitHub: https://github.com/vivekboyina

---

<p align="center">
  <strong>HAKKU — Your Voice. Your Rights. Your HAKKU.</strong>
</p>

<p align="center">
  Know Your Rights. Speak With Confidence.
</p>
