Auth-enabled frontend
======================

Configuration
-------------
- Backend GraphQL URL is configured via `src/config.js` using env var `REACT_APP_GRAPHQL_URL` or defaults to `http://localhost:4001/`.

Run
---
1. Ensure backend is running and exposes `login(nombre, password) { value }`.
2. Install deps: `npm install`
3. Start dev server: `npm start`

Flow
----
- Login page calls mutation, stores JWT in localStorage under `authToken`.
- Apollo client attaches `Authorization: Bearer <token>` header.
- Protected routes require token; Home shows user name decoded from token and a logout button.
