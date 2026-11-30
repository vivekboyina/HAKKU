# Checking HAKKU

From the extracted hakku folder on Windows:

```powershell
cd frontend
npm.cmd ci
npm.cmd run build:vite
npm.cmd run build
cd ..
py -3.13 -m unittest discover -s tests -v
```

The portable build creates the assets exercised by the static-serving test. Generated assets and dependencies are excluded from the distribution.

## Release checks

26 deterministic Python tests passed on Linux with CPython 3.13. Both frontend production builds passed. The suites exercise the HTTP provider contract, status handling, retries, storage isolation, concurrency, lexical retrieval in three language modes, cutoff handling, topic changes, compact prompts, citation membership and truncated completions. The tests use local fixtures only.

A separate DOM integration check loaded the built React app against the Python server and a local provider fixture. It exercised retry after a rate limit, headings, emphasis, lists, quotations, tables, code, raw HTML handling, official source links, copying and new chat. The Vite development proxy passed an API health check. Native Windows execution, visual layout on a phone, device voice features and live generation quality were not assessed in this environment.

## Live check on the intended laptop

Start with the README commands. The CLI generation check validates provider access. For a separate quality check, use these questions in sequence:

1. Someone punched me without any reason in India today. What should I do?
2. What if the same attacker threatens me again?
3. What if the proof is a video?
4. Can police refuse to register my complaint?
5. What are my fundamental rights?
6. I received a defective product. What can I do?
7. Explain JavaScript closures.

Check that the reply leads with safety when relevant, distinguishes reporting and FIR registration, avoids automatic classifications and blanket remedies, and uses only pertinent source summaries. Open the sources and compare each legal claim with the text. The closures answer should have no legal sources. Repeat the incident in Telugu and mixed Telugu-English and correct the date to June 2024. Check the answer distinguishes offence timing from pending proceedings. For topics beyond the index, check that it identifies the coverage gap. Use a qualified legal reviewer for decisions about real cases.
