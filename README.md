# Batoo Search + Stats Test

Minimal frontend to prove the Batoo production backend responds through a same-origin proxy.

## Vercel variables

Set these in Vercel before deploying:

```env
BOATS_API_PROXY_TARGET=https://batoo-api.65-108-208-5.nip.io
NEXT_PUBLIC_BOATS_API_BASE_URL=/boats-api
```

Optional, only for admin analytics:

```env
BATOO_ADMIN_API_KEY=...
```

Do not expose `BATOO_ADMIN_API_KEY` with a `NEXT_PUBLIC_` prefix.

## Local run

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

The browser calls:

```text
/boats-api/api/v1/search?q=axopar&per_page=3
/boats-api/api/v1/search/stats?q=axopar
```

Next rewrites those requests to:

```text
https://batoo-api.65-108-208-5.nip.io/api/v1/search
https://batoo-api.65-108-208-5.nip.io/api/v1/search/stats
```
