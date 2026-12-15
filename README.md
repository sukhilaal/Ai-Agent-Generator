# Orbit — AI automation workspace

Orbit is a full-stack workspace for building personal AI agents, chatting with separate agent histories, connecting Google services, and reviewing sensitive actions before execution.

> The provided project brief references Part-I and Part-II PDFs, but those files were not included with the supplied text attachment. This implementation follows the requirements present in that master prompt.

## Stack

- Frontend: React, Vite, Tailwind CSS, Redux Toolkit, React Router, Firebase Authentication
- Backend: Node.js, Express, MongoDB/Mongoose, Firebase Admin
- Agent runtime: LangChain, LangGraph, Gemini, modular tool registry, MCP SDK dependency
- Integrations: Google OAuth/Gmail/Calendar, Cloudinary, Instagram Graph API, Razorpay

## Local development

1. Install Node.js 20+ and MongoDB (local or Atlas).
2. Copy `frontend/.env.example` to `frontend/.env` and `backend/.env.example` to `backend/.env`.
3. Configure Firebase web and Admin credentials, Gemini, and MongoDB. Integration credentials can be added as each integration is enabled.
4. Install dependencies from the repository root, then each app directory:

   ```sh
   npm install
   npm --prefix frontend install
   npm --prefix backend install
   npm run dev
   ```

The frontend runs at `http://localhost:5173`; the API runs at `http://localhost:4000`. To build the frontend, run `npm run build`.

## Firebase setup

Create a Firebase project, enable Google as a sign-in provider, and add the local frontend origin to Authorized domains. Copy the web app values to `frontend/.env`. Create a service account and copy its project ID, client email, and private key into the backend environment. Keep the service-account private key only on the server.

## Google OAuth setup

Create a Google OAuth 2.0 Web application client. Set the authorized redirect URI to the value of `GOOGLE_CALLBACK_URL` (locally: `http://localhost:4000/api/integrations/google/callback`). Add the same client ID and secret to the backend environment. Enable Gmail API and Calendar API in the Google Cloud project. The app requests read/send Gmail scopes and Calendar event scopes when the user connects each service.

## Other integrations

- **Gemini:** Set `GEMINI_API_KEY`; `GEMINI_MODEL` defaults to `gemini-2.0-flash`.
- **Search:** Set `SERPAPI_API_KEY` for the configured SerpAPI provider.
- **Cloudinary:** Set cloud name, API key, and API secret. Image uploads accept JPG, PNG, WEBP, or GIF up to 8 MB.
- **Instagram:** Set `INSTAGRAM_ACCOUNT_ID`, `INSTAGRAM_ACCESS_TOKEN`, and optionally `INSTAGRAM_GRAPH_VERSION`. The configured account must meet Meta's publishing requirements.
- **Razorpay:** Set key ID and secret. Never expose the secret in the frontend. Set the webhook secret if webhook processing is added.
- **OAuth token encryption:** Set `TOKEN_ENCRYPTION_KEY` to 32 random bytes encoded as 64 hexadecimal characters.

If a service is not configured, its UI shows setup status or the API returns a configuration error. No credentials are included in the repository.

## Data and safety

Every protected API request verifies a Firebase ID token and scopes agent, conversation, approval, payment, and integration records to the authenticated MongoDB user. Agent histories use a distinct user/agent thread. Sensitive actions are stored as expiring approval records; the external send/create/publish call only runs after an authenticated approval request. Payment signatures are checked on the backend before a credit grant.

The initial Google OAuth flow needs a production review before public use: configure consent screen verification and restrict OAuth scopes as appropriate for your deployment. Use MongoDB Atlas or another replica-set deployment for production transaction guarantees.

## Render deployment

Deploy the backend as a Render Web Service with root directory `backend`, build command `npm install`, and start command `npm start`. Set all backend environment variables from `backend/.env.example`; set `FRONTEND_URL` to the deployed static-site origin and `BACKEND_URL` to the API origin.

Deploy the frontend as a Render Static Site with root directory `frontend`, build command `npm install && npm run build`, and publish directory `dist`. Set `VITE_API_URL` to `https://<backend>.onrender.com/api` and configure all Firebase web values. Add the frontend domain to Firebase Authorized domains. Add the deployed backend callback URL to Google OAuth Authorized redirect URIs and update `GOOGLE_CALLBACK_URL`.

Do not commit `.env` files. Restrict CORS to the exact production frontend origin. Configure your MongoDB network access and Render secrets before opening the service to users.

## API overview

- `GET/POST/PUT/DELETE /api/agents`
- `GET /api/chat/:agentId/history`, `POST /api/chat/:agentId`
- `POST /api/chat/:agentId/approval/:approvalId`
- `GET /api/integrations`, Google connect/callback, and disconnect
- `POST /api/uploads/image`
- `GET /api/payments/plans`, create order, verify, and payment history
- `GET /api/credits/balance` and `/api/credits/history`

Health check: `GET /api/health`.
