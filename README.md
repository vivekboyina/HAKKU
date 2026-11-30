# HAKKU

HAKKU is a local Indian legal-awareness assistant with Groq chat, English, Telugu and mixed Telugu-English responses, voice controls, and the original self-guided tools. The Python backend uses the standard library. Node.js with npm is needed for the React frontend.

## Windows startup

Extract the ZIP. Open two PowerShell terminals in the extracted **hakku** folder (the folder containing this README). Use Python 3.13 and Node.js 22 LTS or newer.

**Terminal 1 — backend**
```powershell
cd backend
py .\server.py --prompt-key --check-ai --serve
```

Enter your Groq key in the hidden terminal prompt. This checks a genuine completion using `openai/gpt-oss-120b` at `https://api.groq.com/openai/v1` and then serves on port 8787. The check fails visibly if the provider rejects the request.

**Terminal 2 — frontend**
```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

Open http://localhost:5173. Run the install once after extracting or changing the lockfile. Local development uses Vite's same-origin API proxy. Chat needs internet access and a provider account with model access. Voice input also depends on browser and microphone permissions.

For single-server use, run `npm.cmd run build` in frontend, then run `py .\server.py --prompt-key --check-ai --open` in backend. To use a local configuration file, copy backend/.env.example to backend/.env, set the credential locally, and omit `--prompt-key`. Avoid putting credentials in frontend files.

## Legal sources and privacy

The offline index in `backend/knowledge/india.json` contains short summaries, applicability metadata, multilingual aliases and official links. Each legal turn retrieves at most three records. The server resolves cited record IDs to links and source summaries. The summaries are in English. Chat replies use the selected language. General questions use the same provider.

The corpus covers selected central provisions and assistance services. It is a dated reference collection. State amendments, case law, detailed historical IPC offences and many other issues need independent checking. A valid source link identifies the selected record. It cannot establish that the model applied the record correctly. The app provides awareness and practical guidance. A qualified local advocate can assess an individual case.

Conversation turns are kept in server memory and expire after inactivity. The browser stores recent chat titles and IDs for that tab. Recent messages and selected facts are sent to the configured AI provider. Avoid identifying details. Cloud transcription, when selected, sends audio to the speech provider. No complaint is submitted through the app.

See TESTING.md for deterministic checks and the live evaluation procedure.
