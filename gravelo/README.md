# Gravelo

**High-end bicycle shop customer interview and recommendation system.**

A guided, touch-friendly web application that helps shop employees interview customers, understand their riding preferences, pull in real ride data from fitness platforms, and deliver personalized product recommendations powered by your inventory.

---

## Features

- **Multi-step interview wizard** — adaptive questions covering experience, riding style, terrain, goals, and budget
- **Fitness platform integration** — OAuth connections to Strava, Garmin, Wahoo, and TrainingPeaks
- **Ride data analysis** — auto-computes fitness level, terrain preference, weekly hours, avg power, estimated FTP
- **ML-ready recommendation engine** — rule-based today, with clear hooks for replacing with trained models
- **Employee dashboard** — see all interviews, search customers, review and approve recommendations
- **PWA / tablet-first** — works offline, installable, optimized for iPad and touchscreens
- **Mobile-ready architecture** — components can be extracted for React Native with minimal changes

---

## Brands Stocked

| Category | Brands |
|----------|--------|
| **Frames** | Enve, Surly, Mosaic, Forbidden, Allied |
| **Components** | Chris King, White Industries, Cane Creek, One Up Components |
| **Wheels** | DT Swiss, Industry Nine |
| **Accessories** | Silca |

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS (mobile-first, touch-optimized) |
| Database | Prisma ORM + SQLite (dev) / PostgreSQL (prod) |
| State | React hooks + fetch (no external state library needed at this scale) |
| Auth | Platform OAuth2 (Strava, Wahoo, TrainingPeaks) + OAuth 1.0a (Garmin) |
| ML (future) | Python/FastAPI microservice or TensorFlow.js |

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm

### Setup

```bash
cd gravelo

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your API keys

# Set up database
npm run db:push
npm run db:seed

# Start development server
npm run dev
```

App runs at [http://localhost:3000](http://localhost:3000).

### First Run

1. Open `http://localhost:3000/dashboard`
2. Click **New Interview** to start a customer session
3. Walk through the 7-step wizard with the customer
4. Optionally connect their Strava/Garmin/Wahoo/TrainingPeaks account
5. Review AI-generated recommendations

---

## Project Structure

```
gravelo/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Brand & product seed data
├── src/
│   ├── app/
│   │   ├── page.tsx           # Landing page
│   │   ├── dashboard/         # Employee dashboard
│   │   ├── interview/         # Interview wizard + detail views
│   │   └── api/               # REST API routes
│   │       ├── customers/
│   │       ├── interviews/
│   │       ├── recommendations/
│   │       └── auth/          # OAuth callbacks (Strava, Garmin, Wahoo, TP)
│   ├── components/
│   │   └── interview/
│   │       └── steps/         # 7 interview step components
│   ├── lib/
│   │   ├── prisma.ts          # DB client
│   │   ├── recommendations.ts # Recommendation engine
│   │   └── integrations/      # Strava, Garmin, Wahoo, TrainingPeaks clients
│   └── types/                 # Shared TypeScript types
└── public/
    └── manifest.json          # PWA manifest
```

---

## Fitness Platform Setup

### Strava
1. Create app at [strava.com/settings/api](https://www.strava.com/settings/api)
2. Set `Authorization Callback Domain` to your domain
3. Add `STRAVA_CLIENT_ID` and `STRAVA_CLIENT_SECRET` to `.env`

### Garmin
1. Apply for Garmin Developer Program at [developer.garmin.com](https://developer.garmin.com/gc-developer-program/overview/)
2. Note: Garmin uses **OAuth 1.0a** — production requires crypto signing (install `oauth-1.0a` package)
3. Add `GARMIN_CONSUMER_KEY` and `GARMIN_CONSUMER_SECRET` to `.env`

### Wahoo
1. Apply at [developer.wahooligan.com](https://developer.wahooligan.com/)
2. Add `WAHOO_CLIENT_ID` and `WAHOO_CLIENT_SECRET` to `.env`

### TrainingPeaks
1. Apply at [developer.trainingpeaks.com](https://developer.trainingpeaks.com/)
2. Add `TRAININGPEAKS_CLIENT_ID` and `TRAININGPEAKS_CLIENT_SECRET` to `.env`

---

## Recommendation Engine

**Current (Phase 1): Rule-based scoring**

Products are scored based on:
- Riding style tag matching (road, gravel, mountain, enduro, etc.)
- Budget alignment
- Fitness level (inferred from ride data or interview answers)
- Terrain preference (derived from avg elevation per km)
- Power output (prefers race/aero products for high-power riders)

**Future (Phase 2): ML model**

The `src/lib/recommendations.ts` file contains a detailed guide for integrating a trained ML model once sufficient interview + purchase outcome data has been collected. Options:

- **Python microservice** (FastAPI + XGBoost/scikit-learn) — best for flexibility
- **TensorFlow.js** — runs in-process, no additional service
- **Cloud ML** (SageMaker, Vertex AI, Azure ML) — managed, scales automatically

Training features will include normalized interview responses + ride data metrics. Labels will be the actual products purchased. Employee overrides are logged for active learning.

---

## Mobile / Native App Path

This app is built with the future native app in mind:

1. **API layer is fully separate** — `src/app/api/` provides a complete REST API that any frontend (React Native, Flutter, native iOS/Android) can consume
2. **Component logic is pure React** — moving components to React Native requires mainly swapping HTML elements for RN primitives and Tailwind for StyleSheet
3. **Recommended path**: Add [Expo](https://expo.dev) as the native client and share the existing Next.js API layer

---

## Production Deployment

```bash
# Build
npm run build

# Database (use PostgreSQL in production)
# Set DATABASE_URL="postgresql://..." in production env
npm run db:migrate

# Deploy to Vercel (recommended)
vercel deploy

# Or run directly
npm start
```

---

## License

Private — for use by shop employees only.
