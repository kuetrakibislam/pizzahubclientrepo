<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

# PizzaHub client app

Early-stage Next.js 16 App Router frontend (Next 16.5.1, React 19). npm is the package manager (`package-lock.json`); no CI, no test runner. Routes: home (`src/app/page.tsx` + home sections), public `/menu` and `/menu/[id]`, `(auth)/sign-in|sign-up`, role-aware `/dashboard` (incl. `/dashboard/edit-menu-item/[id]`), and better-auth's catch-all API route. The stock `README.md` is create-next-app boilerplate — trust this file and the code over it.

## Commands

- `npm run dev` — dev server (Turbopack, the Next 16 default).
- `npm run build`, `npm run start` — production build and serve.
- `npx tsc --noEmit` — typecheck. There is no npm script for it; it currently passes.
- `npm run lint` — full ESLint run; `npx eslint <path>` for one file.
- No test runner or test script exists.

`next build` runs TypeScript but not ESLint, so run `npm run lint` separately. Full lint currently exits 1 with 2 pre-existing `react-hooks/set-state-in-effect` errors in generated shadcn files (`src/components/ui/carousel.tsx`, `src/hooks/use-mobile.ts`) plus 2 warnings; use that as the baseline instead of assuming your change caused them.

## Framework config that changes defaults

- `next.config.ts` enables `reactCompiler` and `experimental.agentFeedback`; `cacheComponents` and `partialPrefetching` are explicitly `false` — don't write docs or code assuming Cache Components semantics.
- Use the generated global route helpers (`PageProps<'/path'>`, `LayoutProps<'/path'>`) instead of hand-writing `params`/`searchParams` types. They are emitted into `.next/dev/types` and referenced by `next-env.d.ts`; never edit `next-env.d.ts`. (After adding a route, run `next build`/`next dev` once so its generated type exists before typechecking.)
- Server components that read `headers()` (dashboard gate, edit-menu-item gate) are wrapped in `<Suspense>` by their page — copy that pattern for new request-bound server components.
- React Compiler is on; do not add `useMemo`/`useCallback` purely for memoization.
- Tailwind is v4 loaded through `@tailwindcss/turbopack`. There is no `tailwind.config.*`; theme tokens live in `src/app/globals.css` under `@theme inline`. Do not add a Tailwind v3-style config.

## Structure and conventions

- `@/*` maps to `src/*` (see `tsconfig.json`). Routes in `src/app`, primitives in `src/components/ui`, hooks in `src/hooks`, auth/highlighting helpers in `src/lib`.
- shadcn uses the `base-nova` style (`components.json`) and is built on `@base-ui/react`, not Radix. Add primitives with `npx shadcn@latest add <component>`. Generated files use `cn` from the `cn` package (also re-exported by `@/lib/utils`); keep that import style. Base UI triggers compose with a `render` prop (e.g. `SheetTrigger render={<Button/>}`), not Radix's `asChild` — copy an existing usage instead of assuming Radix APIs.
- Root `src/app/layout.tsx` renders the global `Navbar` and `Footer` on every route, including `(auth)` and `/dashboard` (which adds its own sidebar/mobile `Sheet` header). Account for that chrome when styling those pages.
- Dashboard wiring: `src/app/dashboard/page.tsx` wraps `DashboardGate` in `<Suspense>`; the gate (server) reads `headers()` + `auth.api.getSession`, redirects signed-out users to `/sign-in`, and passes a normalized role (`vendor`/`admin`, else `customer` — see `src/components/dashboard/nav.ts`) to the client `DashboardShell`. The active section is client state synced to `?section=` via `window.history.replaceState` (not the router), and the sidebar is hidden below `lg` in favour of a `Sheet`. `my-menu-items` (`my-menu-items.tsx`) fetches the vendor's items via the JWT-protected `GET /menuitems/mine` (`src/lib/api.ts`; the server also returns legacy items with no `vendorId`, and a vendor's first edit claims ownership of such an item) and renders the vendor table (stacked rows below `sm`); its view/toggle/delete actions use the vendor JWT (`PATCH`/`DELETE /menuitems/:id`), and the edit action links to the standalone update page `/dashboard/edit-menu-item/[id]` (`src/app/dashboard/edit-menu-item/[id]/page.tsx`, covered by `src/proxy.ts`, re-checks the session/role server-side, then loads the item from the ownership-checked `GET /menuitems/:id/edit`). `add-menu-item` (`add-menu-item-form.tsx`) is shared by the add section (`POST /add-menuitem`, success alert + reset) and that update page (prefilled, `PUT /menuitems/:id`, toast + redirect back to My Menu Items); it keeps a live preview and sends only `imageUrl`/`imageFileName` for imagery (never file bytes). `customer-orders` (`customer-orders.tsx`, vendor-only) reads the queue from the JWT-protected `GET /api/orders/vendor` (pending first, customer and dish joined server-side) and accepts/rejects pending rows through `PATCH /api/orders/:id/status` (`accepted`/`rejected`); the server only allows the owning vendor (orders with a null `vendorId` follow the item's owner) and answers `409 ORDER_ALREADY_DECIDED` for a second decision. `my-orders` (`my-orders.tsx`, customer-only) lists the customer's own orders from `GET /api/orders/mine` (newest first, dish and vendor joined) and cancels pending rows through `PATCH /api/orders/:id/cancel`; the server only accepts the pending → cancelled transition, so accepted, rejected or cancelled orders answer `409 ORDER_NOT_CANCELLABLE`, and a details dialog shows the full order. Status labels/colours are shared by both sides through `src/components/dashboard/order-status.ts` (`pending`/`accepted`/`rejected`/`cancelled`). `manage-users` (`manage-users.tsx`, admin-only) lists accounts from `GET /api/users` with a debounced name/email search and role filter, edits roles inline through `PATCH /api/users/:id/role` and blocks/unblocks through `PATCH /api/users/:id/block`; the server never returns `image`, caps the list at 200 rows, refuses self-block/self-role changes (`409`), normalizes unknown roles to `customer`, and blocking deletes the target's sessions (Better Auth then refuses new sessions because `src/lib/auth.ts` has a `session.create.before` hook, and `verifyJWT` rejects the target's live JWTs). User rows are normalized by `src/lib/users.ts`; order rows by `src/lib/order.ts`, which also formats the `YYYY-MM-DD` delivery date without timezone drift, and the queue switches from stacked rows (`lg:hidden`) to a table. `manage-menu-items` (`manage-menu-items.tsx`, admin-only) lists every dish from `GET /api/menuitems` (vendor display name joined, pending first, image data never returned) and reviews it through `PATCH /api/menuitems/:id/status` (`approved`/`rejected`), `PATCH /api/menuitems/:id/details` (partial admin edit that leaves imagery and tags intact) and `DELETE /menuitems/:id`; approved rows toggle availability via `PATCH /menuitems/:id`, and the table has a search box plus status filter with rows normalized by `src/lib/manage-menu.ts`. Vendor submissions are stored as `pending` by `POST /add-menuitem` (admin-created dishes as `approved`) and the public `GET /menuitems` only returns non-pending/non-rejected dishes, so nothing goes live before review. `profile-settings`, `subscriptions` and `transactions` are still `sectionCopy`-driven `Empty` placeholders. Menu normalization is shared through `src/lib/menu-normalize.ts`; menu items carry `status` (`approved`/`pending`/`rejected`, default `approved` when the field is absent).
- Auth is better-auth with the native MongoDB driver (no ORM or migrations). `src/lib/auth.ts` is server-only and throws at import if `BETTER_AUTH_DB_URL` is unset. The handler is `src/app/api/auth/[...all]/route.ts`; the browser client is `src/lib/auth-client.ts`. The JWT plugin signs a minimal claims set (`id`, `role`, `email`) via `definePayload` on purpose: the default payload is the whole user document, whose base64 `image` data URL can exceed Node's 16 KB header limit and makes every authorized request fail with `431 Request Header Fields Too Large`.
- `src/lib/auth-client.ts` is a single `createAuthClient` (`baseURL: NEXT_PUBLIC_API_URL || http://localhost:3000`, `inferAdditionalFields`, `jwtClient`), exporting `signIn`/`signUp`/`useSession` from that same client. The JWT plugin is enabled in `auth.ts`.
- Menu browse/detail (`src/app/menu/page.tsx`, `src/app/menu/[id]/page.tsx`) are public; server-side reads go through `src/lib/menu-server.ts` (`fetchMenuItems`, `fetchFeaturedMenuItems` → `GET /menuitems/featured`, `fetchMenuItem`) against `NEXT_PUBLIC_SERVER_URL`. The homepage `FeaturedPizzas` section (`src/components/home/featured-pizzas.tsx`) shows the first four admin-approved available pizzas (legacy rows with no `status` count as approved; Sides/Desserts excluded) with a "Browse Full Menu" button to `/menu`, wrapped in `<Suspense>` with a skeleton. The homepage `MenuCategories` section (`src/components/home/menu-categories.tsx`) renders one small icon card per DB category from `GET /menuitems/categories` (distinct approved categories with counts), each linking to `/menu?category=<category>`. The order form (`src/components/menu/menu-order-form.tsx`) sends guests to `/sign-in?callbackUrl=...`; signed-in users get a JWT via `src/lib/api.ts` (`authClient.token()`) and POST to `{NEXT_PUBLIC_SERVER_URL}/api/orders`. The Express server (`../../pizzahub_server`, separate repo — start with `npm run dev` there, port 5000) verifies JWTs with JWKS in `middlewares/verifyJWT.js` and derives role/ownership from the DB user, never token claims. Restart that server after editing it: a long-running process on port 5000 keeps serving old code (symptom: new literal routes like `/menuitems/mine` return 400/404 because they fall through to `/menuitems/:id` — register literal routes before `/:id`). `src/proxy.ts` matcher covers `/dashboard/:path*` plus `/profile`/`/payment` (matcher only — those pages don't exist yet) by session cookie.
- Required env vars (gitignored `.env`): `BETTER_AUTH_DB_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SERVER_URL`. Never commit or echo their values. The server also reads `BETTER_AUTH_JWKS_URL`, `BETTER_AUTH_ISSUER`, and `BETTER_AUTH_AUDIENCE`.
- Form convention (auth forms): `"use client"` components built from shadcn `Field`/`FieldGroup`/`FieldLabel` + `Input`, `h-11 rounded-lg` controls, `bg-brand` primary buttons, `Spinner` for pending state. Clear form/pending state before `router.push` (see `sign-in-form.tsx`) or a revisited form stays stuck in its pending state.

## Next.js 16 docs

Read the installed, version-matched docs under `node_modules/next/dist/docs/` (start at `llms.txt`) before writing Next.js code; APIs may differ from your training data. The managed Next.js blocks at the top of this file are regenerated by `next dev` — keep them and put project notes outside them.
