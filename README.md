# Relay Chat

Relay is a focused real-time chat experience for direct and group conversations. It is the frontend take-home project built against the supplied REST and Socket.IO service.

## Submission links

| Resource | Link |
| --- | --- |
| Repository | <https://github.com/mrakib007/chat-application> |
| Landing page | <https://chat-application-psi-smoky.vercel.app/> |
| Chat workspace | <https://chat-application-psi-smoky.vercel.app/chat> |
| Supplied API Swagger | <https://frontend-task-chatapp.onrender.com/docs/> |

The application is deployed on Vercel at the links above. The public landing and login routes are available, while `/chat` remains protected and redirects unauthenticated visitors to `/login`. A final two-account hosted messaging check remains the recommended release verification because it requires approved disposable accounts.

## What is included

- Public landing page at `/` with responsive layout, product-specific chat preview, `/login` and `/chat` entry points, and reduced-motion support.
- Phone/name login at `/login`; a new phone number is registered by the supplied API automatically.
- Authenticated chat workspace at `/chat`.
- Search by user name or phone number with debounced queries.
- Direct conversation creation or reopening.
- Group creation with a name and at least two additional participants.
- Message history with loading, empty, error, retry, and automatic top-of-history loading states.
- Enter-to-send composer with Shift+Enter for a newline and local whitespace validation.
- Conversation-scoped appearance settings with five wallpaper themes, color/depth controls, and locally persisted quick-emoji preferences.
- Mobile list/thread navigation, per-conversation unread counts, polite incoming-message announcements, and keyboard-safe conversation dialogs.
- Socket.IO live message and conversation updates without a refresh.
- Attention-aware scrolling: new messages do not force the user away from older content, and older-message loading preserves the viewport while fetching 30-message pages.
- Interactive landing-page reading-mode demo for simulating incoming messages while reading earlier content.
- Focused unit tests plus mocked Playwright smoke tests for API normalization, auth, validation, cache synchronization, socket behavior, scroll behavior, and core browser flows.

## Tech stack

- Next.js 16 App Router
- React 19 and TypeScript
- Redux Toolkit and RTK Query
- Socket.IO Client
- Tailwind CSS 4
- Lucide React icons
- Vitest
- Playwright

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
NEXT_PUBLIC_SITE_URL=https://chat-application-psi-smoky.vercel.app
```

`NEXT_PUBLIC_API_URL` defaults to the supplied REST base URL. `NEXT_PUBLIC_SOCKET_URL` is optional; when omitted, the socket origin is derived from the REST URL by removing `/api`. Environment files are ignored and must never contain committed tokens.

### Verification commands

```bash
npm test
npm run lint
npm run build
npm run test:e2e
npm start
```

The production server started by `npm start` serves the build created by `npm run build`.
The browser suite starts its own production server on port `3100`; install its local browser once with `npx playwright install chromium`.

## Deploy on Vercel

1. Import `https://github.com/mrakib007/chat-application` into Vercel.
2. Keep the detected framework as Next.js and the root directory at the repository root.
3. Add these production environment variables:

   ```bash
   NEXT_PUBLIC_API_URL=https://frontend-task-chatapp.onrender.com/api
   NEXT_PUBLIC_SOCKET_URL=https://frontend-task-chatapp.onrender.com
   NEXT_PUBLIC_SITE_URL=https://chat-application-psi-smoky.vercel.app
   ```

4. Deploy with the default build command, `npm run build`.
5. Verify `/`, `/login`, and `/chat` on the deployed origin. Use two authenticated sessions to verify that a message sent in one session appears in the other without a refresh.
6. Keep `NEXT_PUBLIC_SITE_URL` equal to the production origin. The current submission uses `https://chat-application-psi-smoky.vercel.app`; update the submission links above if Vercel's production domain changes.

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
    AttentionAwareDemo.tsx   # interactive reading-mode proof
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

The headline, “Keep the signal. Lose the scramble.”, leads into a real product preview showing a conversation, live state, typing state, and a pause control. The page then explains the three product promises—direct rooms, group energy, and live signal—before letting visitors simulate a new message while reading earlier content and jump back to the latest message.

The chat workspace prioritizes the active conversation on desktop and uses a list-then-thread model on narrow screens. Message arrival is conditional on scroll position: users at the bottom see the latest content, while users reading older messages keep their place, receive a polite announcement, and get a count-aware “jump to latest” affordance.

## Testing and manual review

The latest verified local handoff passed:

```text
48 unit tests passed
18 Playwright Chromium smoke tests passed with mocked REST and Socket.IO behavior
ESLint passed
Next.js production build passed
```

The browser smoke checks confirm landing reading mode, login validation, protected redirects, mobile list/thread navigation, dialog Escape/focus behavior, failed-send draft preservation, direct/group creation, participant selection semantics, appearance customization, and loading the next message-history page at the scroll boundary. The deployed public-route check confirmed that `/` and `/login` render and unauthenticated `/chat` redirects to `/login`. Two-account hosted messaging and Socket.IO verification still requires approved disposable accounts.

## AI assistance and manual decisions

AI assistance was used for requirements analysis, implementation planning, code scaffolding, focused test suggestions, API-shape normalization, UI copy exploration, and review of the supplied PDF and Swagger contract.

Manual engineering decisions and checks included:

- Probing the live API instead of trusting incomplete Swagger response schemas.
- Choosing typed feature endpoints and explicit normalizers instead of copying broad `unknown` helpers from a familiar reference project.
- Verifying the REST/Socket.IO identifier mismatch (`_id` versus `id`) and the inconsistent cursor behavior.
- Keeping whitespace validation and attention-aware scrolling as explicit product rules.
- Reviewing the responsive landing structure, reduced-motion CSS, interactive preview control, and auth redirects in a browser.
- Running unit tests, lint, a production build, and mocked browser smoke tests before handoff.

## Known limitations and next improvements

The remaining release gates are:

- Verify two-session messaging, reconnect behavior, Socket.IO updates, and the hosted environment with disposable accounts.
- Expand Playwright coverage for reconnect, scroll preservation, duplicate events, and older-history pagination.
- Resolve or replace the backend's unreliable message cursor contract.
- Add full group administration UI for participants, admins, rename, and leave actions.
- Add stronger reconnect reconciliation once the backend contract is available.
- Move authentication to secure server-managed cookies with refresh handling.
- Add monitoring and request tracing for production operations.

## Brief summary

Relay delivers the requested real-time direct/group chat flow and a product-specific landing page with clear interaction states, while the frontend normalizes the supplied API's irregular responses at the boundary. Madagascar is included here as the required brief-summary word from the assignment.
