# NEET Hub

A link-directory site for NEET aspirants: NEET-specific batch page links, latest NTA news, an adaptive practice quiz, and an AI chatbot for general guidance.

## Project structure

```
neet-hub/
├── index.html          ← the whole frontend (HTML/CSS/JS in one file)
├── api/
│   └── chat.js          ← serverless function, proxies chat requests to Gemini
├── .env.example         ← copy to .env for local development
├── .gitignore            ← keeps .env out of version control
└── package.json
```

## 1. Add your API key

**Never paste your real API key into a chat, doc, or commit it to a repo — treat any key that's been shared that way as compromised and generate a fresh one from Google AI Studio if that ever happens.**

**For local testing:**
1. Copy the example file: `cp .env.example .env`
2. Open `.env` and replace the placeholder with your real key:
   ```
   GOOGLE_API_KEY= AQ.Ab8RN6J4oSRZrFBVTCgfYfok99676JbGCQvYZOPb1XHRx44nwA
   ```
3. `.env` is already in `.gitignore`, so it won't get committed.
4. Install the Vercel CLI if you don't have it: `npm i -g vercel`
5. Run `vercel dev` from the project folder — this runs both the static site and the `/api/chat` function locally, so the chatbot actually works. (Opening `index.html` directly in a browser will *not* run `api/chat.js`, since that's server-side code — you'll see the platform cards, news, and quiz work fine, but the chat widget will show a connection error until it's served through `vercel dev` or deployed.)

**For production, once deployed (see step 2):**
1. Go to your Vercel dashboard → your project → **Settings → Environment Variables**.
2. Add a variable named `GOOGLE_API_KEY` with your real key as the value.
3. Redeploy (Vercel prompts you to redeploy after adding env vars, or push a new commit).

## 2. Deploy

From the project folder:
```
npm i -g vercel   # if not already installed
vercel
```
Follow the prompts (link or create a project). Vercel automatically serves `index.html` as the static site and `api/chat.js` as a serverless function — no extra config needed.

Netlify works too, but its serverless functions expect a slightly different file shape (`netlify/functions/chat.js` with a different handler signature) — let me know if you'd rather target Netlify and I'll adjust `api/chat.js` accordingly.

## 3. Add a custom domain

In the Vercel dashboard → your project → **Settings → Domains** → add your domain and follow the DNS instructions shown there.

## 4. Where to update content going forward

All in `index.html`, near the top of the `<script>` block:

| What | Variable | Notes |
|---|---|---|
| Platform NEET batch links | `platforms` array | Update `neetUrl` for each — coaching sites restructure these over time |
| NTA news | `ntaNews` array | Replace the placeholder entries with real ones from https://neet.nta.nic.in |
| Exam countdown date | `EXAM_DATE` | Update yearly to the official NEET-UG date |
| Quiz questions | `quizBank` object | 5 sample questions per subject/difficulty are included — add more anytime, structure is `quizBank[subject][difficulty] = [{ question, options, correctIndex, explanation }]` |

The AI system prompt and model name live in `api/chat.js` if you want to adjust the chatbot's behavior or switch models later.
