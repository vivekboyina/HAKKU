HAKKU - citation validation hotfix

Apply to the existing HAKKU-Upgraded project, not the original pre-RAG project.
1. Stop the Python backend (Ctrl+C).
2. Extract this patch and copy its backend and tests folders into the existing hakku project root. Accept replacement of the four files. Keep backend/.env unchanged.
3. In the backend folder run: py .\server.py --prompt-key --check-ai --serve
4. Enter the key privately. Keep backend and Vite running. Open a new chat at http://localhost:5173 and send the original assault question.

Changes: one bounded corrective generation at most on legal reference/truncation failure; lower corrective completion budget; labeled local-source fallback instead of showing rejected prose; ordinary assault retrieves an additional reporting procedure record. Existing strict reference validator, API model, frontend and API key configuration remain intact. The correction call uses a shorter socket timeout. Uncovered legal questions receive limited practical fallback guidance rather than uncited legal claims.

Tests: 28 selected Python tests passed with simulated providers, including HTTP regression for the original question. One existing static assets/workflows/expiry test returned 404 in the complete suite because frontend/dist is absent from the supplied ZIP. Build the frontend using its existing README to run that test. No live Groq or Windows execution performed here. Source content from the supplied knowledge database was reused, not independently legally audited. Reference membership validation cannot guarantee the truth of all model claims.
