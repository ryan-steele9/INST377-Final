# Developer Manual

## Tech Stack
- Backend: Node.js + Express
- Database: Supabase
- Front End: HTML, CSS, JavaScript, Leaflet 1.9.4 and Chart.js
- Hosting: Vercel

## Installation
1. Clone Repo: ```bash git clone https://github.com/ryan-steele9/INST377-Final.git```
2. ```bash cd INST377-Final```
3. ```bash npm install```

## Environment
Create `.env` file in project root with:
- `SUPABASE_URL`
- `SUPABASE_KEY`
- `CENSUS_KEY`: api.census.gov/data/key_signup.html

## API Endpoints
| Method | Path | Description |
|---|---|---|
| GET | `/api/zips` |
| GET | `/api/policies` |
| GET | `/api/forecast` |
| GET | `/api/risk_scores` |
| POST | `/api/risk_scores` |