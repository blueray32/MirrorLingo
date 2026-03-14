# Spec: Fix missing API routes (local/Docker) — stubs v1

## Objective

Remove frontend-breaking 404s by implementing stub Next.js API routes for conversation memory + mistake coaching endpoints.

## Background

When using Conversation/Analytics in Docker (localhost:3001), the frontend requests these endpoints and receives 404:

- `/api/conversation-memory/relationship-status`
- `/api/conversation-memory/conversation-memory`
- `/api/mistake-patterns/categories`
- `/api/mistake-patterns/lessons`
- `/api/mistake-patterns/trends`

## Constraints / non-goals

- This v1 is **stubs only** (no real persistence yet).
- Do not change UI behavior beyond returning successful placeholder responses.

## Acceptance criteria

- All listed endpoints return **200** for GET.
- Endpoints return a small, well-formed JSON payload.
- No new console errors during normal navigation (Home → Conversation → send message; open Analytics).

## Implementation

Add Next.js API routes under `frontend/pages/api/`.

## Validation

- `npm test`
- `npm run type-check`
- `npm run build`
- Manual: open http://localhost:3001, start conversation, send a message, check browser console shows no 404s for these endpoints.
