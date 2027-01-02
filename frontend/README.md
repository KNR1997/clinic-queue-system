# Clinic queue frontend

React, TypeScript and Ant Design, built with Vite. It started from an admin template and follows the [frontend design](../docs/05-system-design/frontend-design/architecture.md).

## Run

Start the [backend](../backend/README.md) first. You need [pnpm](https://pnpm.io/). Run these from `frontend/`.

```powershell
pnpm install
pnpm dev
```

Open http://127.0.0.1:5173. Vite forwards every `/api` request to the backend on port 8000, so the browser sees one site and the session cookie works.

## Check

| Command       | What it does                                          |
| ------------- | ----------------------------------------------------- |
| `pnpm test`   | Run the tests. They use fake replies, not the backend |
| `pnpm lint`   | Find likely mistakes                                  |
| `pnpm format` | Format the code                                       |
| `pnpm build`  | Check types and build into `dist/`                    |

## Add a page

1. Create `src/features/<name>/<Name>Page.tsx` with a default export.
2. Add it to `src/router/lazyPages.ts`, then to the right role's group in `src/router/index.tsx`. Start its path with that role's path, such as `/admin/staff`.
3. For staff, add a menu entry in `src/router/navigation.tsx`.

`RequireRole` only hides pages. The backend must check the role on every request.

Put API calls in the feature's `api.ts`, and use `getErrorMessage` from `src/lib/http.ts` to show errors. Add matching fake replies to `src/test/handlers.ts`.
