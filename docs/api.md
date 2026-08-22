# Relay Chat API

This document is the frontend-facing contract for the chat application. The supplied Swagger document at <https://frontend-task-chatapp.onrender.com/docs/> defines request methods, paths, and payloads, but intentionally omits response bodies and status codes. The response examples below were captured from the live deployment on 2026-08-22 and have been sanitized.

## Environments

| Purpose | URL |
| --- | --- |
| REST API | `https://frontend-task-chatapp.onrender.com/api` |
| Socket.IO origin | `https://frontend-task-chatapp.onrender.com` |
| Health check | `GET https://frontend-task-chatapp.onrender.com/health` |

The REST API uses `Authorization: Bearer <token>` for protected requests. Socket.IO receives the same token in its handshake auth object.

## Authentication

### `POST /auth/login`

Logs in an existing phone number or registers a new phone number automatically.

Request:

```json
{
  "phone": "+15551234567",
  "name": "Ada Lovelace"
}
```

Observed success status: `200`.

Response:

```json
{
  "token": "<jwt>",
  "user": {
    "_id": "<user-id>",
    "name": "Ada Lovelace",
    "phone": "+15551234567",
    "createdAt": "2026-08-22T02:20:58.878Z"
  }
}
```

### `GET /auth/me`

Returns the user represented by the bearer token.

Observed success status: `200`.

Response:

```json
{
  "_id": "<user-id>",
  "name": "Ada Lovelace",
  "phone": "+15551234567",
  "createdAt": "2026-08-22T02:20:58.878Z"
}
```

Unlike login, this endpoint returns the user directly rather than inside a `user` or `data` property.

## Users

### `GET /users/search?q=<term>`

Searches users by name or phone number. The query is required and should not be sent when empty.

Observed success status: `200`.

Response:

```json
[
  {
    "_id": "<user-id>",
    "name": "anikur",
    "phone": "01750885871"
  }
]
```

## Conversations

### `GET /conversations`

Lists the authenticated user's direct and group conversations.

Observed success status: `200`.

Response:

```json
{
  "data": [
    {
      "_id": "<conversation-id>",
      "type": "direct",
      "lastMessage": {},
      "updatedAt": "2026-08-22T02:21:28.952Z",
      "participant": {
        "_id": "<user-id>",
        "name": "anikur",
        "phone": "01750885871"
      }
    }
  ]
}
```

Direct conversations expose one `participant` summary for the other user. Group conversations expose group metadata and participant records; the exact list response should be treated as a discriminated union by `type`.

### `POST /conversations`

Starts or reopens a direct conversation with another user.

Request:

```json
{
  "userId": "<other-user-id>"
}
```

Observed success status: `200`.

Response:

```json
{
  "_id": "<conversation-id>",
  "participants": ["<current-user-id>", "<other-user-id>"],
  "createdAt": "2026-08-22T02:21:28.952Z"
}
```

The create response is more compact than the conversation-list response. The frontend normalizes both into one conversation model.

### `POST /conversations/group`

Creates a group conversation. The creator is automatically included and becomes an admin. The request's `participantIds` represent the additional members.

Request:

```json
{
  "name": "Project Team",
  "participantIds": ["<user-id-1>", "<user-id-2>"]
}
```

Observed success status: `201`.

Response:

```json
{
  "_id": "<conversation-id>",
  "type": "group",
  "name": "Project Team",
  "createdBy": "<current-user-id>",
  "admins": ["<current-user-id>"],
  "participants": [
    {"_id": "<current-user-id>", "name": "Ada Lovelace", "phone": "+15551234567"},
    {"_id": "<user-id-1>", "name": "Grace Hopper", "phone": "<phone>"},
    {"_id": "<user-id-2>", "name": "Katherine Johnson", "phone": "<phone>"}
  ],
  "createdAt": "2026-08-22T02:21:34.502Z",
  "updatedAt": "2026-08-22T02:21:34.502Z"
}
```

The product requires at least three total group members, so the UI requires at least two additional participants.

## Messages

### `GET /conversations/{id}/messages?limit=<n>&before=<cursor>`

Returns message history. `limit` is optional; `before` is an optional cursor for loading older messages.

Observed empty response status: `200`.

Response:

```json
{
  "messages": [],
  "hasMore": false
}
```

Observed populated response:

```json
{
  "messages": [
    {
      "_id": "<message-id>",
      "conversation": "<conversation-id>",
      "sender": "<user-id>",
      "text": "Hello!",
      "createdAt": "2026-08-22T02:21:32.032Z"
    }
  ],
  "hasMore": false
}
```

The live API currently returns messages newest-first. The client reverses the page for chronological display and inserts newly sent messages at the newest end of the cached API page.

The `before` cursor is documented by Swagger but its behavior is inconsistent in the current deployment: probing with the oldest message `_id` returned the same page rather than an older page, while passing an ISO timestamp produced a server error. The client sends the oldest known message id, deduplicates every page by message id, and stops offering the control when a cursor returns no new messages.

### `POST /messages`

Sends a message to a direct or group conversation.

Request:

```json
{
  "conversationId": "<conversation-id>",
  "text": "Hello!"
}
```

Observed success status: `200`.

Response:

```json
{
  "_id": "<message-id>",
  "conversation": "<conversation-id>",
  "sender": "<current-user-id>",
  "text": "Hello!",
  "createdAt": "2026-08-22T02:21:32.032Z"
}
```

The API accepts whitespace-only text, so the client must reject `text.trim().length === 0` before sending.

## Group administration

These request contracts come from Swagger and will be implemented only after the core chat flow is complete:

| Method | Path | Body |
| --- | --- | --- |
| `POST` | `/conversations/{id}/participants` | `{ "userIds": ["<user-id>"] }` |
| `DELETE` | `/conversations/{id}/participants/{userId}` | none |
| `POST` | `/conversations/{id}/admins` | `{ "userId": "<user-id>" }` |
| `PATCH` | `/conversations/{id}` | `{ "name": "Renamed Team" }` |

Only group admins may add/remove/promote/rename. A member may leave by deleting their own membership.

## Socket.IO

Connect to the host origin, not the REST `/api` path:

```ts
const socket = io("https://frontend-task-chatapp.onrender.com", {
  auth: { token }
});
```

Events defined by the supplied API contract:

| Direction | Event | Payload |
| --- | --- | --- |
| Client to server | `message:send` | `{ conversationId: string; text: string }` |
| Server to client | `message:new` | `{ id, conversation, sender, text, createdAt }` |
| Server to client | `conversation:updated` | Updated group conversation |

The frontend deduplicates incoming messages by the canonical normalized id, patches RTK Query caches, and preserves the current scroll position when the user is reading older messages.

The live `message:new` event uses `id` for the message identifier, while REST responses use `_id`. The normalization layer accepts both forms.

## Error and status notes

The Swagger contract intentionally leaves status codes and error bodies unspecified. Live probing found:

- Missing authentication on `/conversations` returns `401`.
- A non-existent conversation id produced `500` rather than a client-readable `404`.
- The API accepted whitespace-only messages with `200`; the frontend must enforce the product rule.
- `GET /health` works at the host root. `GET /api/health` returned `404` during probing.

The UI therefore uses normalized client-side error messages and does not assume every backend failure is represented by a consistent JSON error object.
