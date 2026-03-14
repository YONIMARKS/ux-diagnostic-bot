# UX Diagnostic Bot

A simple full-stack web app that collects a short UX questionnaire, sends answers to an AI model, displays a structured diagnosis, and logs every diagnosis to Google Sheets.

## Tech Stack

- **Frontend:** React + Vite
- **Backend:** Node.js + Express
- **AI:** OpenAI Responses API with JSON schema output
- **Storage:** Google Sheets API append

## Questionnaire

The app asks 4 questions:

1. What is the main issue with your website?
2. What type of business is it?
3. What is the goal of the website?
4. Paste your website URL (optional)

## AI Output JSON

The backend enforces and returns this structured shape:

```json
{
  "ux_score": 7,
  "main_problem": "Unclear value proposition above the fold",
  "recommended_service": "Conversion-focused UX audit",
  "short_explanation": "Improving first-screen clarity and CTA hierarchy should reduce bounce and increase conversions."
}
```

The API response also includes:

```json
{
  "sheetSaved": true
}
```

## Setup

### 1) Install dependencies

```bash
npm install
```

### 2) Configure environment variables

Copy examples:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Update `server/.env` with:

- `OPENAI_API_KEY`
- `GOOGLE_SHEETS_SPREADSHEET_ID`
- `GOOGLE_SERVICE_ACCOUNT_EMAIL`
- `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` (keep `\n` escaped new lines)

Also share your Google Sheet with the service account email.

### 3) Run in development

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`

## API

### `POST /api/diagnose`

Body:

```json
{
  "mainIssue": "Visitors drop off from pricing page",
  "businessType": "SaaS",
  "websiteGoal": "Increase trial signups",
  "websiteUrl": "https://example.com"
}
```
