# ConnectX

ConnectX is a real-time messaging app. The React client uses the Express API for authentication, people search, profiles, conversations, and paginated message history. Socket.IO delivers live messages and reconnects after interruptions. PostgreSQL stores users, refresh token hashes, conversations, and messages through Prisma.

## Local development

Use Node.js 22.13 or newer and a running PostgreSQL instance. Create a development database, copy each package's `.env.example` to `.env`, and fill in the database connection and two different random JWT secrets. Use `localhost` consistently for both apps so the browser treats the API and frontend as same-site.

From `server/`:

```sh
npm ci
npx prisma generate --config prisma7.config.ts
npx prisma migrate deploy --config prisma7.config.ts
npm run dev
```

From `client/` in another terminal:

```sh
npm ci
npm run dev -- --strictPort
```

Open [ConnectX on localhost](http://localhost:5173).

| Variable | Package | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | Client | API base URL including `/api` |
| `DATABASE_URL` | Server | PostgreSQL connection string |
| `CLIENT_URL` | Server | Exact frontend origin, including scheme and port when applicable |
| `JWT_ACCESS_SECRET` | Server | Signs and verifies access tokens |
| `JWT_REFRESH_SECRET` | Server | Signs and verifies refresh tokens |
| `PORT` | Server | HTTP listener port |
| `NODE_ENV` | Server | Set to `production` to require HTTPS for the refresh cookie |

## How sign-in works

1. Registration creates an account with a bcrypt password hash, then takes the user to sign-in. Login returns the user and a 15-minute access token. Zustand keeps both in memory.
2. Login also sets a seven-day refresh cookie. The browser stores and sends the cookie automatically. Its `HttpOnly` flag keeps it out of JavaScript, and its `/api/auth` path limits where the browser sends it. PostgreSQL stores a SHA-256 hash of the refresh token.
3. On startup, the app asks the API to refresh using the cookie and then calls `GET /api/users/me` with the new access token. The route guards wait for both steps. Missing or invalid sessions go to sign-in when accessing chat. Network and server failures show a retry screen. Signed-in users who open login or registration are routed to chat.
4. Axios attaches the access token as a Bearer header. When a protected request returns 401, requests in the same tab share one refresh, then retry once. A delayed 401 uses an already-updated token when possible. Auth endpoints use a credentialed Axios instance without automatic refresh. The server revokes the previous refresh token and inserts its replacement in one transaction.
5. Sign-out clears the in-memory session and React Query cache, disconnects the chat socket, waits for any in-flight refresh, then calls the API to revoke the cookie's token and clear the cookie. Failed remote sign-out produces a Sonner message with a retry action. A reload may restore the session if the server could not revoke it.

## Deployment and limitations

- Serve the frontend and API from the same site over HTTPS in production. Credentialed CORS uses the configured frontend origin. Auth POSTs require JSON and reject a different Origin, so browsers cannot use cross-origin forms or an unapproved CORS origin to change the session.
- Refresh coordination is per tab. Tabs that refresh at the same time can receive different results because only one request can rotate a given token. Reload the losing tab to retry with the browser's current cookie.
- Signing out revokes the refresh token. Previously issued access tokens remain valid until their 15-minute expiry.
- If a refresh response is lost after the server commits the rotation, the browser may need to sign in again.

## Checks

- Client: `npm run build` (includes TypeScript), `npm run lint`, and `npm test`.
- Server: `npm run build` (includes TypeScript) and `npm test -- --run`. For the HTTP integration tests, set `CONNECTX_TEST_DATABASE_URL` in the shell to a disposable PostgreSQL database that already has the migrations applied. Without it, the database suite is skipped.
