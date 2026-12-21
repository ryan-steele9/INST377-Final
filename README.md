# INST377 Final Project - Home Risk Analysis for Insurers

This project provides crucial data for insurance companies. Insurers are often
subject to severe weather conditions, which can create periods of high risk of
home damage and claims. This project aims to provide risk scores that describe
the level of risk for Boston area homes, focusing on winter weather events. The
insights it provides help underwriters write better (less risky) business, claims
adjusters prepare for large influxes of incoming claims, and actuaries price
policies more accurately.

Developer Manual: docs/developer_manual.md
Vercel link: https://inst-377-final-l6bv.vercel.app/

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