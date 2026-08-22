# Relay Chat

Relay is a focused real-time chat experience for direct and group conversations. It is the frontend take-home project built against the supplied REST and Socket.IO service.

## Submission links

| Resource | Link |
| --- | --- |
| Repository | <https://github.com/mrakib007/chat-application> |
| Landing page | To be added after deployment: `/` |
| Chat workspace | To be added after deployment: `/chat` |
| Supplied API Swagger | <https://frontend-task-chatapp.onrender.com/docs/> |

The application is ready for deployment. The two hosted application URLs will replace the placeholders above after the deployment target is available.

## What is included

- Public landing page at `/` with responsive layout, product-specific chat preview, `/login` and `/chat` entry points, and reduced-motion support.
- Phone/name login at `/login`; a new phone number is registered by the supplied API automatically.
- Authenticated chat workspace at `/chat`.
- Search by user name or phone number with debounced queries.
- Direct conversation creation or reopening.
- Group creation with a name and at least two additional participants.
- Message history with loading, empty, error, retry, and older-message states.
- Enter-to-send composer with Shift+Enter for a newline and local whitespace validation.
- Socket.IO live message and conversation updates without a refresh.
- Attention-aware scrolling: new messages do not force the user away from older content, and older-message loading preserves the viewport.
- Focused unit tests for API normalization, auth, validation, cache synchronization, socket behavior, and scroll behavior.

## Tech stack

- Next.js 16 App Router
- React 19 and TypeScript
- Redux Toolkit and RTK Query
- Socket.IO Client
- Tailwind CSS 4
- Lucide React icons
- Vitest

## Run locally

### Requirements

- Node.js compatible with the installed Next.js version
- npm

### Install and start

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

Create `.env.local` when overriding the supplied defaults:

```bash
NEXT_PUBLIC_API_URL=https://frontend-task-chatapp.onrender.com/api
NEXT_PUBLIC_SOCKET_URL=https://frontend-task-chatapp.onrender.com
```

`NEXT_PUBLIC_API_URL` defaults to the supplied REST base URL. `NEXT_PUBLIC_SOCKET_URL` is optional; when omitted, the socket origin is derived from the REST URL by removing `/api`. Environment files are ignored and must never contain committed tokens.

### Verification commands

```bash
npm test
npm run lint
npm run build
npm start
```

The production server started by `npm start` serves the build created by `npm run build`.

## Deploy on Vercel

1. Import `https://github.com/mrakib007/chat-application` into Vercel.
2. Keep the detected framework as Next.js and the root directory at the repository root.
3. Add these production environment variables:

   ```bash
   NEXT_PUBLIC_API_URL=https://frontend-task-chatapp.onrender.com/api
   NEXT_PUBLIC_SOCKET_URL=https://frontend-task-chatapp.onrender.com
   ```

4. Deploy with the default build command, `npm run build`.
5. Verify `/`, `/login`, and `/chat` on the deployed origin. Use two authenticated sessions to verify that a message sent in one session appears in the other without a refresh.
6. Replace the two placeholder application links in the submission table with the deployed origin and its `/chat` route.

No custom rewrites or server configuration are required for this Next.js app.

## Architecture

The project uses the Next.js App Router for routing and keeps the interactive application code in feature folders:

```text
app/
  page.tsx                    # landing page
  login/page.tsx              # login route
  chat/page.tsx               # protected chat route
features/
  auth/                       # login UI and validation
  chat/                       # workspace, dialogs, messages, scroll logic
  marketing/                 # landing page sections and preview
hooks/useChatSocket.ts        # auth-aware socket lifecycle
lib/                          # session, socket, and API error helpers
redux/
  api/baseApi.ts              # fetchBaseQuery and bearer headers
  api/authApi.ts              # login/current-user endpoints
  api/chatApi.ts              # users, conversations, groups, messages
  features/authSlice.ts       # token, user, and hydration state
  store.ts                    # Redux store
types/                        # API and normalized domain types
docs/api.md                   # frontend-facing live API contract
docs/api-probe-notes.md       # probe evidence and derived decisions
```

### RTK Query

`baseApi` owns the shared `fetchBaseQuery`, reads the token from the Redux auth slice, and applies `Authorization: Bearer <token>` to protected requests. Feature APIs are injected into that base rather than creating unrelated API clients.

The response normalizers in `authApi.ts` and `chatApi.ts` convert the live API's inconsistent shapes into stable frontend models. For example, `_id` becomes `id`, `conversation` becomes `conversationId`, and `sender` becomes `senderId`. This keeps components independent from backend naming and envelope changes.

The cache uses list-level and entity-level tags. Message mutations patch the relevant conversation preview and message page, while Socket.IO events use `api.util.updateQueryData` through `chatCacheSync.ts` to update only the affected caches.

### Authentication and session lifecycle

The login mutation stores the returned session in `sessionStorage` and Redux. Hydration happens only in the browser. The chat gate waits for hydration, redirects unauthenticated users to `/login`, connects the socket after a token is available, and clears the session, socket, and RTK Query cache on logout.

`sessionStorage` was chosen because this take-home does not include a backend-controlled web session or refresh-token endpoint. A production version should prefer an HttpOnly, Secure, SameSite cookie flow to reduce the impact of XSS.

### Socket.IO synchronization

The socket connects to the host origin, not the REST `/api` path, and sends the JWT as handshake auth:

```ts
io(socketOrigin, { auth: { token } });
```

`useChatSocket` owns connection lifecycle and listens for `message:new` and `conversation:updated`. Incoming messages are normalized, deduplicated by stable id, inserted into the active message cache, and reflected in the conversation preview. Connection state is visible in the workspace without blocking already loaded data.

## API contract and live-service notes

The complete frontend-facing contract is in [`docs/api.md`](docs/api.md), with probe evidence in [`docs/api-probe-notes.md`](docs/api-probe-notes.md).

Important behaviors discovered from the live service:

1. Login returns `{ token, user }`, while `/auth/me` returns the user directly.
2. User search returns a bare array; conversations return `{ data: [...] }`.
3. REST messages use `_id`, `conversation`, and `sender`; Socket.IO messages use `id` with the same relationship fields.
4. The API accepts whitespace-only messages, so the product rule is enforced in the composer before the request.
5. The documented `before` cursor did not paginate consistently during probing. The client deduplicates pages and stops when a cursor produces no new messages rather than looping or duplicating content.
6. `/health` works at the host root, while `/api/health` returned `404`.
7. An invalid conversation id returned `500`; the UI therefore treats unknown backend error bodies defensively and offers retry states.

These inconsistencies are handled at the API boundary and documented rather than hidden in UI components.

## Design and product decisions

The landing page uses an ink/navy base with electric cyan activity accents, lime status cues, and warm fuchsia/amber details. The visual language is intentionally closer to a calm communication tool than a generic SaaS dashboard.

The headline, “Keep the signal. Lose the scramble.”, leads into a real product preview showing a conversation, live state, typing state, and a pause control. The page then explains the three product promises—direct rooms, group energy, and live signal—before showing the attention-aware scrolling behavior that matters most in a chat product.

The chat workspace prioritizes the active conversation on desktop and remains usable at narrow widths. Message arrival is conditional on scroll position: users at the bottom see the latest content, while users reading older messages keep their place and receive a “jump to latest” affordance.

## Testing and manual review

The latest verified landing-page commit passed:

```text
35 tests passed
ESLint passed
Next.js production build passed
git diff --check passed
```

The browser smoke check confirmed the landing content, the `/chat` workspace link, and the pause/play state of the interactive preview. Earlier live checks covered login, protected REST requests, direct and group creation, history, message sending, Socket.IO handshake, and a two-client `message:new` flow.

## AI assistance and manual decisions

AI assistance was used for requirements analysis, implementation planning, code scaffolding, focused test suggestions, API-shape normalization, UI copy exploration, and review of the supplied PDF and Swagger contract.

Manual engineering decisions and checks included:

- Probing the live API instead of trusting incomplete Swagger response schemas.
- Choosing typed feature endpoints and explicit normalizers instead of copying broad `unknown` helpers from a familiar reference project.
- Verifying the REST/Socket.IO identifier mismatch (`_id` versus `id`) and the inconsistent cursor behavior.
- Keeping whitespace validation and attention-aware scrolling as explicit product rules.
- Reviewing the responsive landing structure, reduced-motion CSS, interactive preview control, and auth redirects in a browser.
- Running tests, lint, and a production build before each phase was committed.

## Known limitations and next improvements

With more time, I would:

- Deploy the app and add the real landing and chat URLs above.
- Add end-to-end browser coverage for login, direct chat, group creation, reconnect, and scroll preservation.
- Resolve or replace the backend's unreliable message cursor contract.
- Add full group administration UI for participants, admins, rename, and leave actions.
- Add per-conversation unread counts and stronger reconnect reconciliation.
- Move authentication to secure server-managed cookies with refresh handling.
- Add monitoring, request tracing, and a small error-reporting boundary for production.

## Brief summary

Relay delivers the requested real-time direct/group chat flow and a product-specific landing page with clear interaction states, while the frontend normalizes the supplied API's irregular responses at the boundary. Madagascar is included here as the required brief-summary word from the assignment.
