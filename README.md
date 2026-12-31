# SportHub Web

Web client for billiard venues: live table status, playing time and billing, staff shifts,
revenue reports, and AI-generated advice.

Built with React 18, TypeScript, Vite, Tailwind CSS, and SignalR. The API is in
[SportHub_EXE_BE](https://github.com/TanhLuu/SportHub_EXE_BE).

## Roles

| Role | Screens |
| --- | --- |
| Visitor | Home page, venue registration |
| Staff | Dashboard, tables, session history, IoT devices, revenue, own shifts |
| Manager | All of the above, plus shift planning, staff accounts, subscription, venue profile, AI insights |
| SuperAdmin | System dashboard, venue approval, subscriptions, users, AI provider settings |

## Run

You need Node.js 20 or later and a running API.

```bash
cp .env.example .env   # address of the API
npm ci
npm run dev
```

The app opens on `http://localhost:5173`, which the API allows by default (`Cors:AllowedOrigins`).

| Command | Purpose |
| --- | --- |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (Vitest) |
| `npm run build` | Type check and production build |

## Structure

| Folder | Contents |
| --- | --- |
| `src/app` | Application setup and routes, with role checks |
| `src/features` | One folder per feature: auth, table, shift, revenue, venue, subscription, ai, user |
| `src/shared` | HTTP client, configuration, common components, hooks, and helpers |
| `src/pages` | Public pages and dashboard |

## Things to know

- **Session.** Access tokens live 5 minutes. When several requests get a 401 at once, they share
  one refresh call, because the API accepts each refresh token only once
  (`src/shared/api/axiosAuth.ts`).
- **Live tables.** Table changes arrive over SignalR. The API picks the venue from the token.
- **Roles.** Route guards only hide screens. The API checks every request.
- **Known limitation.** Tokens are kept in `localStorage`, which any script on the page can read.
