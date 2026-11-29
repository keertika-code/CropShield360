# CropShield 360 🌾
**Before the Storm. Beyond the Loss.** — AI crop protection platform for Indian farmers.

## Project Structure
```
CropShield-360/
├── frontend/                 # React + Vite client
│   ├── index.html
│   ├── vite.config.js
│   ├── public/               # icons, manifest, service worker
│   └── src/
│       ├── main.jsx          # entry point (providers)
│       ├── App.jsx           # main layout + page switching
│       ├── pages/            # standalone pages (reset password)
│       ├── components/       # all UI screens & widgets
│       ├── context/          # Auth, App, Language, Theme state
│       ├── services/         # business logic + database calls
│       ├── data/             # demo / mock data
│       ├── lib/              # supabase client, backend API client
│       ├── styles/           # index.css, legacy.css, premium.css, polish.css
│       └── assets/
│
└── backend/                  # Node.js + Express API
    ├── server.js             # entry point
    ├── src/
    │   ├── config/           # env variables
    │   ├── middleware/       # auth (JWT check), rate limiting
    │   ├── routes/           # /api/ai, /api/mandi, /api/sms
    │   ├── controllers/      # request handlers
    │   └── services/         # AI provider, prompts
    └── database/migrations/  # PostgreSQL schema (run in order)
```

## Tech Stack
- **Frontend:** React 19, Vite, Tailwind CSS, Recharts, Lucide icons
- **Backend:** Node.js, Express, Vercel AI SDK (OpenAI)
- **Database & Auth:** Supabase (PostgreSQL + Auth + Storage)
- **APIs:** Open-Meteo weather, data.gov.in mandi prices, Fast2SMS

## Setup
### 1. Database
Create a Supabase project and run the SQL files in `backend/database/migrations/` in order (0000 → 0007) in the SQL editor. Migration `0007_refresh_postgrest_schema.sql` refreshes the PostgREST schema cache and re-grants access to `get_pools()`.

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env     # fill in keys (keep this file private)
npm run dev              # http://localhost:5000
```

### 3. Frontend
```bash
cd frontend
npm install
cp .env.example .env     # fill in Supabase URL/key (keep this file private)
npm run dev              # http://localhost:5173
```

## API Endpoints
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | /api/health | – | Health check |
| POST | /api/ai/diagnose | – | Crop disease detection from photo |
| POST | /api/ai/damage | ✔ | Field damage % estimate |
| POST | /api/ai/copilot | ✔ | Voice farming copilot |
| POST | /api/ai/saathi | – | In-app help chat |
| GET | /api/mandi/prices | – | Live mandi prices |
| POST | /api/sms/send | ✔ | SMS alert to farmer |

## New: Smart Intelligence Suite (sidebar → SMART INTELLIGENCE)
| Page | What it does |
|---|---|
| Sentinel Threat Forecast | Crop + stage + live weather → pest/disease **risk forecast**, 7-day outlook, saved alert history, add inspection task |
| Neighbourhood Threat Radar | Farmers report suspected threats; map shows only clusters of 3+ farmers (~11 km grid). No individual locations exposed |
| ProofBook Evidence | Dated, geo-tagged photos/bills/events timeline per crop; printable evidence report for insurance/loans |
| Input Guardian | Product label check (banned/restricted/off-label/expiry/batch), PPE & pre-harvest interval reminders, spray log. Never suggests doses |
| WaterWise Irrigation | FAO-56 crop-coefficient water need, stress forecast chart, pump-hours & cost; logs cost to Kheti Khata |
| Learning from Harvest | Post-harvest questionnaire, season comparison charts, personal lessons for next crop |

Code: `frontend/src/components/smart/*`, logic in `frontend/src/services/smartEngine.js`, storage hook `services/useRecords.js` (signed in → Supabase, guest → device).
**Database:** run `backend/database/migrations/0008_smart_features.sql` (tables `farm_records`, `threat_reports`, RPC `threat_clusters`).
OCR hook for label scanning is marked in `InputGuardianView.jsx` — connect your vision API there.

## New: Insights & Analytics on every module
Each existing page now ends with an "Insights & Analytics" section (charts + tables) — `frontend/src/components/insights/`.
Data comes from AppContext (your Supabase data when signed in, demo data otherwise). Panels marked "Indicative" use estimated trends until connected to real analytics.
Dark-mode readability fixes and card/table polish are in `frontend/src/styles/polish.css` (bottom of file).
