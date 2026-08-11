# NYC Citi Bike & Weather Analytics Dashboard

A full-stack web app exploring how weather conditions affect NYC Citi Bike ridership, trip duration, and station demand — built on a dataset of 5.6M+ real trip records combined with NOAA weather data.

> **Note:** This started as a team project (CIS 5500, final project, Group 10) at the University of Pennsylvania. This repository is my personal, independently-running copy — I restored the full database onto my own AWS RDS instance and continue to maintain/extend it here as a portfolio piece. Credit to my original teammates (Anne, Abraham/Kenneth, and others) for their contributions to the original team version.

## Features

- **Dashboard** — historical ridership and weather trend overview
- **Station Demand** — analyze demand patterns by station, including weather sensitivity
- **Trip Planner** — historical travel-time analysis between stations, with weather impact

## Tech Stack

- **Frontend:** Next.js 16 (TypeScript, React)
- **Backend:** Node.js / Express
- **Database:** PostgreSQL (AWS RDS)
- **Data:** NYC Citi Bike trip data + NOAA daily weather data (~5.6M trip records)

## Running Locally

You'll need your own PostgreSQL database populated with the schema/data (see `database/` for setup scripts) and a `server/config.json` with your database credentials (not included in this repo for security).

**Backend:**
```bash
cd server
npm install
node server.js
```
Runs at `http://localhost:8080`

**Frontend:**
```bash
cd client1
npm install
npm run dev
```
Runs at `http://localhost:3000`

## Project Structure

```
client1/    → Next.js frontend
server/     → Express backend + API routes
database/   → SQL schema and setup scripts
data/       → Source data files
data_cleaning/ → Data preprocessing notebooks
```

