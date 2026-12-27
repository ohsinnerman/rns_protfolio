# RNS Solutions website

The public website for RNS Solutions, and the private page where the team keeps its portfolio.

- **Visitors** see what kinds of websites we make, book a demo or ask a question. They never log in.
- **The admin** logs in at `/admin`. The first tab holds every website, grouped by type of business. The second holds demo bookings and questions.

```
frontend/   the website and the admin page (Preact, Vite, TypeScript)
backend/    the API and the database (Hono, Turso)
DESIGN.md   colours, type, layout and the rules behind them
```

The two folders are separate projects. Each can go on Vercel or Cloudflare.

## Run it on your computer

You need Node 20.19 or newer.

```sh
cd backend
npm install
npm run setup        # asks for the admin email and password, then writes .env
npm run dev          # http://localhost:8787
```

In a second terminal:

```sh
cd frontend
npm install
npm run dev          # http://localhost:5173, admin at /admin
```

The database is one local file, `backend/local.db`. It starts with ten placeholder websites, one for each type of business. Delete the file to start again.

## Put it online

### 1. Database

Vercel and Cloudflare do not keep files, so use a [Turso](https://turso.tech) database. On Vercel, connect Turso from the Storage tab of the backend project: it adds its own settings and you can skip `DATABASE_URL` and `DATABASE_AUTH_TOKEN` below. Elsewhere, create a database and copy its address (`libsql://...`) and token. The tables and placeholders are made on first use.

### 2. Backend

Settings, on either host:

| Name | Value |
|---|---|
| `DATABASE_URL` | the Turso address |
| `DATABASE_AUTH_TOKEN` | the Turso token |
| `ADMIN_EMAIL` | the admin's email |
| `ADMIN_PASSWORD_HASH` | from `npm run setup` (it prints new values if `.env` already exists) |
| `SESSION_SECRET` | from `npm run setup` |
| `FRONTEND_ORIGIN` | the website's address, such as `https://example.com` |

- **Vercel:** new project from this repo, with Root Directory `backend`. Vercel sees that it uses Hono; leave the build and output settings empty. The entry file is `src/index.ts`.
- **Cloudflare:** in `backend/`, run `npx wrangler secret put NAME` for each setting, then `npm run deploy:cloudflare`.

Open `https://<backend>/api/health`. It should say `{"ok":true}`. If a setting is missing, it names the one to add. On Vercel, redeploy after changing a setting.

### 3. Frontend

Set `VITE_API_URL` to the backend's address, without `/api`. It is read while building, so build again after changing it.

- **Vercel:** new project from this repo, with Root Directory `frontend`.
- **Cloudflare:** in `frontend/`, run `VITE_API_URL=https://<backend> SITE_URL=https://<website> npm run build`, then `npx wrangler deploy`.

## Change things

| To change | Edit |
|---|---|
| The name | `frontend/src/lib/brand.ts` |
| Page text | `frontend/src/pages/` |
| Choices in the booking form | `frontend/src/lib/options.ts` |
| Colours and type | the top of `frontend/src/styles/site.css` |
| The pictures the tiles make | `frontend/src/tiles/pictures.ts` |
| Where the tiles sit on each page | `frontend/src/tiles/poses.ts` |
| The sample websites | `frontend/src/samples/data.ts` |
| First placeholders in the admin page | `backend/src/placeholders.ts` |

Real websites are added from the admin page, not in code.

## The API

| Address | Who | What |
|---|---|---|
| `POST /api/enquiries` | anyone | send a demo booking or a question |
| `GET /api/images/:id` | anyone with the address | one screenshot |
| `POST /api/login` | anyone | returns a login that lasts 12 hours |
| `/api/admin/portfolio`, `/sites`, `/domains`, `/images`, `/enquiries` | admin | everything in the admin page |

**Sending enquiries to the CRM later:** every enquiry is saved in one place, the `POST /enquiries` handler in `backend/src/routes.ts`. Send it on to the CRM from there, after it is saved.

## Safety

- The password is stored only as a hash. Logins are signed and run out after 12 hours. Changing `SESSION_SECRET` logs everyone out.
- Eight login tries in 15 minutes, and six enquiries an hour, for each visitor.
- The portfolio list is never sent to visitors. Screenshots have long random addresses, but anyone given one can open it.

## Tests

```sh
cd backend && npm test && npm run typecheck
cd frontend && npm run build      # also checks the types
```
