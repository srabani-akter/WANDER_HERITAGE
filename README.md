# Wander & Heritage

**Discover Bangladesh through its landscapes, destinations, and cultural heritage.**

[![Explore the live site](https://img.shields.io/badge/Explore%20the%20live%20site-wander--heritage--e7312.web.app-176B5B?style=for-the-badge)](https://wander-heritage-e7312.web.app/)

Wander & Heritage is a tourism and travel-planning platform focused on Bangladesh. Explore coastal escapes, hill and nature destinations, and historic places—all in one place.

## Explore

**Live website:** [wander-heritage-e7312.web.app](https://wander-heritage-e7312.web.app/)

## Features

- Discover destinations across Bangladesh's coastal, nature, and heritage sectors.
- Browse destination details, travel guides, and hotel information.
- Explore locations on an interactive map.
- Plan trips and estimate travel costs.
- Get AI-assisted travel suggestions and chat support.
- Browse community and dashboard experiences.

## Built with

- React 18
- Vite
- Firebase
- Leaflet
- HTML, CSS, and JavaScript

## Run locally

### Requirements

- Node.js and npm

### Setup

```bash
npm install
```

Create a local `.env` file from the example:

```powershell
Copy-Item .env.example .env
```

On macOS or Linux:

```bash
cp .env.example .env
```

Add your Firebase web app settings to the `VITE_FIREBASE_*` variables in `.env` if you want to use Firebase features locally. Keep `.env` private and never commit API keys.

Start the development server:

```bash
npm run dev
```

Vite prints the local URL in the terminal.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |

## Project pages

The site includes destination discovery and detail pages, travel guides, hotels, an interactive map, trip planner, cost calculator, AI suggestions, community, and dashboard experiences.

## Environment and API keys

The `.env.example` file lists the available configuration variables. Firebase values use the `VITE_` prefix because they are used by the frontend. Optional Gemini or OpenAI keys are intended for server-side use only; do not put private keys in frontend code or publish them.
