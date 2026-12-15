# Orbit — AI Automation Workspace

<p align="center">
  <strong>Bring your tools together. Let capable AI agents handle the busywork.</strong>
</p>

<p align="center">
  <a href="https://orbit-web-three-gamma.vercel.app"><img src="https://img.shields.io/badge/Live%20app-orbit--web--three--gamma.vercel.app-205a46?style=for-the-badge&logo=vercel&logoColor=white" alt="Live app"></a>
  <a href="https://github.com/sukhilaal/Ai-Agent-Generator"><img src="https://img.shields.io/badge/GitHub-Ai--Agent--Generator-181717?style=for-the-badge&logo=github" alt="GitHub repository"></a>
</p>

Orbit is a full-stack AI workspace for creating personal agents, chatting with agent-specific conversation histories, connecting Google services, and reviewing sensitive actions before they run.

## Tech stack

<p>
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React">
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=FFD62E" alt="Vite">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=222222" alt="JavaScript">
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS">
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Express-222222?style=for-the-badge&logo=express&logoColor=white" alt="Express">
  <img src="https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB">
  <img src="https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=222222" alt="Firebase">
  <img src="https://img.shields.io/badge/LangChain-1C3C3C?style=for-the-badge&logo=langchain&logoColor=white" alt="LangChain">
  <img src="https://img.shields.io/badge/Google_Gemini-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Google Gemini">
</p>

| Area | Technologies |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, Redux Toolkit, React Router |
| API | Node.js, Express |
| Data and identity | MongoDB, Mongoose, Firebase Authentication, Firebase Admin |
| AI and agents | Gemini, LangChain, LangGraph, Model Context Protocol (MCP) SDK |
| Integrations | Google OAuth, Gmail API, Google Calendar API, Cloudinary, Instagram Graph API, Razorpay |

## What it does

- Create and configure AI agents with their own instructions and enabled tools.
- Keep separate conversation histories for each agent.
- Connect Google accounts for Gmail and Calendar workflows.
- Prepare sensitive actions such as sending email, creating calendar events, or publishing a post, then require explicit user approval before execution.
- Use Gemini for chat and image analysis, and SerpAPI for web search when configured.
- Manage user-scoped credits and payment records.

## Local development

### Requirements

- Node.js 20 or newer
- MongoDB, local or hosted
- Firebase project with Google sign-in enabled

### Setup

1. Copy `frontend/.env.example` to `frontend/.env` and `backend/.env.example` to `backend/.env`.
2. Add Firebase web settings to the frontend environment. Add Firebase Admin, MongoDB, Gemini, and other server credentials to the backend environment.
3. Install dependencies and start the frontend and API from the repository root:

   ```sh
   npm install
   npm --prefix frontend install
   npm --prefix backend install
   npm run dev
   ```

The frontend runs at `http://localhost:5173`; the API runs at `http://localhost:4000`. Build the frontend with `npm run build`.

## Environment and integrations

Use the example environment files as the source of truth for required variable names. Keep `.env` files and all service credentials out of Git.

- **Firebase:** Configure Google as a sign-in provider. For production, add the deployed app domain to Firebase Authorized domains and configure the Firebase auth handler callback for that domain.
- **Google OAuth:** Create a web OAuth client and set `GOOGLE_CALLBACK_URL` to the backend callback (local default: `http://localhost:4000/api/integrations/google/callback`). Enable Gmail API and Google Calendar API in the associated Google Cloud project.
- **Gemini:** Set `GEMINI_API_KEY`. The backend defaults to `gemini-3.5-flash-lite` unless `GEMINI_MODEL` is set.
- **Search:** Set `SERPAPI_API_KEY` for the configured SerpAPI provider.
- **Cloudinary:** Set the cloud name, API key, and API secret. Image uploads accept JPG, PNG, WEBP, or GIF up to 8 MB.
- **Instagram:** Set `INSTAGRAM_ACCOUNT_ID` and `INSTAGRAM_ACCESS_TOKEN`; optionally set `INSTAGRAM_GRAPH_VERSION`. The account must meet Meta's publishing requirements.
- **Razorpay:** Set the key ID and secret on the backend. Never expose the secret in the frontend.
- **OAuth token encryption:** Set `TOKEN_ENCRYPTION_KEY` to 32 random bytes encoded as 64 hexadecimal characters.

If an integration is not configured, its UI or API reports setup status. Never put Firebase Admin private keys, OAuth client secrets, Gemini keys, database credentials, or payment secrets in frontend variables or source control.

## Deployments

- **Live frontend:** [orbit-web-three-gamma.vercel.app](https://orbit-web-three-gamma.vercel.app)
- **Source:** [github.com/sukhilaal/Ai-Agent-Generator](https://github.com/sukhilaal/Ai-Agent-Generator)
- `frontend/vercel.json` contains the SPA rewrite and Firebase auth-handler proxy for the production Vercel domain.
- `render.yaml` provides a Render blueprint for the frontend and backend. Configure its environment values in Render before deploying.

For production, set the API's `FRONTEND_URL` and `BACKEND_URL`, use a hosted MongoDB instance, configure Firebase and Google OAuth domains/callbacks, and restrict API CORS to the frontend origin. Google OAuth scopes and consent-screen publishing status may require additional review before the app is opened to everyone.

## API overview

- `GET`, `POST`, `PUT`, `DELETE /api/agents`
- `GET /api/chat/:agentId/history`, `POST /api/chat/:agentId`
- `POST /api/chat/:agentId/approval/:approvalId`
- `GET /api/integrations` and Google connect, callback, and disconnect routes
- `POST /api/uploads/image`
- `GET /api/payments/plans` plus order, verification, and payment-history routes
- `GET /api/credits/balance` and `/api/credits/history`
- `GET /api/health`

## Security notes

Protected API requests verify Firebase ID tokens and scope agent, conversation, approval, payment, and integration records to the authenticated MongoDB user. Agent conversations use user- and agent-specific threads. Sensitive external actions are stored as expiring approval records and execute only after an authenticated approval request. Payment signatures are verified by the backend before credits are granted.
