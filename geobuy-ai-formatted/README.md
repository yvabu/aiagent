# GeoBuy AI — frontend prototype (HTML + CSS + vanilla JS)
Run: `cd geobuy-ai && python3 -m http.server 8000` → open http://localhost:8000 (plain scripts, so file:// also works).
Mock layer: everything in `js/mock-api.js` (set `API_BASE_URL`, swap each function body for `fetch`). Assistant, firewall, approval and payments are simulations, not an LLM or a real payment system.
Known limits: product images are generated SVG placeholders; no real backend.
