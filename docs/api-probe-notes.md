# Live API Probe Notes

Probe date: 2026-08-22

Source: `https://frontend-task-chatapp.onrender.com/docs/`

## Method

I used a disposable phone number and a temporary bearer token to exercise the core flow. The token, phone number, and generated identifiers are intentionally not stored in the repository. The probe created temporary API data because the supplied API does not expose a delete endpoint for test cleanup.

## Confirmed observations

1. `POST /api/auth/login` returned `200` and `{ token, user }`. The user object uses `_id`, not `id`.
2. `GET /api/auth/me` returned `200` and a direct user object, not an envelope.
3. `GET /api/users/search?q=a` returned `200` and a bare array of users.
4. `GET /api/conversations` returned `200` with a `{ data: [...] }` envelope.
5. `POST /api/conversations` returned `200` with a compact direct-conversation record whose `participants` are string ids.
6. Empty message history returned `{ messages: [], hasMore: false }` with `200`.
7. Populated history returned `{ messages, hasMore }`; message records use `conversation` and `sender` string ids.
8. `POST /api/messages` returned `200` with the created message record.
9. `POST /api/conversations/group` returned `201` and a group record with participant objects, creator id, admin ids, and timestamps.
10. The API accepted a whitespace-only message. The client must reject it to satisfy the assignment.
11. Missing auth returned `401` for a protected conversation request.
12. An invalid conversation id produced `500` while fetching history; this is documented as an API inconsistency rather than hidden by the frontend.
13. The working health route is `/health` at the host root; `/api/health` returned `404`.
14. Socket.IO is hosted at the root origin and expects `{ auth: { token } }` during connection.
15. Message history is returned newest-first. The documented `before` cursor did not paginate reliably during probing: an oldest message id returned the same page, while an ISO timestamp produced a server error.
16. A two-client live probe confirmed that REST-created messages arrive through `message:new`. The event payload uses `id` (not `_id`) alongside `conversation`, `sender`, `text`, and `createdAt`.

## Frontend decisions derived from the probe

- Normalize `_id` to the canonical frontend `id` field at the API boundary.
- Normalize `conversation` to `conversationId` and `sender` to `senderId` for message view models.
- Unwrap `data` only for the conversation-list endpoint.
- Keep API response types separate from UI types because direct-create and list responses have different shapes.
- Reject blank message text locally before calling the API.
- Treat unknown backend error bodies defensively and show a safe generic message when needed.
- Use entity-specific RTK Query tags so a new message can update one conversation without invalidating unrelated data.
- Reverse history pages for chronological rendering, use the oldest known message id as the cursor, deduplicate by message id, and stop pagination when the API returns no progress.
- Accept both REST `_id` and Socket.IO `id` message identifiers at the normalization boundary.
