# GMP Brain — HBS Knowledge Base

AI-powered knowledge base for Harvard Business School's General Management Program, Cohort 40.  
281 documents indexed: case studies, faculty slides, supplemental readings, coaching materials, guest speaker decks.

**100% free to run** — uses Google Gemini (1,500 free requests/day, no credit card needed).

---

## Deploy to Vercel (5 minutes, free)

### Step 1 — Get a free Gemini API key (2 minutes)

1. Go to [aistudio.google.com](https://aistudio.google.com)
2. Sign in with any Google account
3. Click **"Get API key"** → **"Create API key"**
4. Copy the key (looks like `AIzaSy...`)

No credit card. No billing. Free.

### Step 2 — Push to GitHub

```bash
cd gmp-brain-app
git init
git add .
git commit -m "GMP Brain"
git remote add origin https://github.com/YOUR_USERNAME/gmp-brain.git
git push -u origin main
```

(Create the repo first at github.com — also free.)

### Step 3 — Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) → sign in with GitHub (free)
2. **"Add New Project"** → import your `gmp-brain` repo
3. In **Environment Variables**, add:
   - **Name:** `GEMINI_API_KEY`
   - **Value:** the key you copied in Step 1
4. Click **Deploy**

Vercel gives you a URL: `https://gmp-brain.vercel.app`

### Step 4 — Embed in hbsgmp.com

```html
<iframe
  src="https://gmp-brain.vercel.app"
  width="100%"
  height="100%"
  frameborder="0"
  style="border:none; min-height:600px;"
></iframe>
```

---

## Run locally

```bash
npm install

# Create your env file
cp .env.local.example .env.local
# Open .env.local and paste your GEMINI_API_KEY

npm run dev
# Open http://localhost:3000
```

---

## Knowledge base — what's indexed

281 documents from all 4 GMP modules:

| Professor | Domain | Documents |
|-----------|--------|-----------|
| George Serafeim | Accounting & ESG | 27 |
| Linda Hill | Leadership | 56 |
| Stefan Thomke | Innovation & Operations | 34 |
| Rafael DiTella | Macroeconomics | 33 |
| Tarun Khanna | Strategy & Geopolitics | 25 |
| Scott Mayfield | Finance & Valuation | 24 |
| Rohit Deshpande | Ethics & Governance | 17 |
| Leslie John | Negotiations | 11 |
| Das Narayandas | Marketing & Sales | 11 |
| Claudio Fernandez-Araoz | Talent & Leadership | 4 |
| Amy Edmondson | Organizational Behavior | 1 |
| Hanspeter Pfister | AI & Technology | 2 |
| Coaching materials | Personal Leadership | 16 |
| Participant summaries | Case summaries | 19 |

---

## Update the knowledge base

When new materials arrive, re-extract the PDFs and regenerate `lib/data.js`, then push — Vercel auto-deploys.

