# Election Campaign Assistant (Demo)

This is a minimal React + Vite demo implementing basic election domain features:

- Slogan recognition -> identifies party from common slogans
- Symbol identification -> maps symbol keywords to parties
- Proposed candidate / CM lookup (sample data)
- Autocomplete suggestions while typing
- Speech-to-text via browser Web Speech API (if supported)

Quick start

1. In the project folder, install dependencies:

```bash
npm install
```

2. Run the dev server:

```bash
npm run dev
```

3. Open the shown URL (usually http://localhost:5173) and try typing slogans like "Jai Shri Ram", or "Which party uses the hand symbol", or "Proposed CM for Maharashtra".

Notes

- This demo uses an in-file sample dataset at `src/App.jsx`. Expand `PARTY_DATA` with more slogans, symbols, and candidates as needed.
- Speech recognition depends on your browser supporting the Web Speech API (Chrome/Edge typically).

Next steps I can take for you

- Add more complete party/candidate datasets (CSV/JSON import)
- Implement fuzzy matching and NER for more robust inputs
- Hook to a backend API for live candidate lists and constituency data

If you want any of those, tell me which and I will implement it.
