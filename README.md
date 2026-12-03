# Arogya Pharma EMS

Next.js 16 App Router, React 19, TypeScript, Tailwind CSS, and TanStack Query v5.

## Setup

1. Run `npm install`.
2. Copy [.env.example](.env.example) to `.env.local` and set `BACKEND_API_URL` to the authentication/employee backend (default: `http://localhost:4186`). This value stays on the server.
3. Start the backend, then run `npm run dev` and open http://localhost:3000.

## Source structure

```text
src/
  app/                         Routes, layouts, and API handlers only
    (auth)/                    Login, OTP verification, forgot password
    (protected)/               Verified session and shared application shell
      (common)/                Dashboard redirect, profile, security, unauthorized
      admin/                   Shared Admin/Super Admin workspace and menu destinations
      employee/                Legacy personal page adapters
      [...workspace]/          Database-configured workspace prefixes
    api/                       Same-origin backend endpoints
  features/                    Business code grouped by domain
    auth/                      Login/OTP components, services, queries, types
    employees/                 Directory/form components, services, queries, types
    company/                   Company service and types
    departments/               Department service and types
    roles/                     Role/permission service and types
    menus/                     Menu service, validation, cache, navigation
    workspace/                 Shared page implementations and route authorization
  components/                  Reusable UI, layout, role gate, tables, charts
  context/auth-context.tsx      Session context and navigation lifecycle
  providers/query-provider.tsx React Query provider
  hooks/                       Shared hooks (debounce, role guard)
  lib/
    api/                       Browser client, server backend client, endpoints
    auth/                      Server DAL, API guard, cookies, responses, RBAC
    query/                     QueryClient factory and global defaults
    utils/                     Formatting and validation helpers
  config/                      Navigation, role policy, server environment
  styles/                      Shared design tokens
  proxy.ts                     Fast unauthenticated redirect
tests/                         Authorization, auth lifecycle, Query cache and API tests
```

The `@/` alias resolves to [src](src). Route groups in parentheses do not change URLs. For example, `(protected)/(common)/profile` remains `/profile`. Menu URLs are fixed page paths (for example `/dashboard`). The current role's `menuBasePath` from `/api/v1/auth/me` supplies the prefix. Admin and Super Admin currently use `/admin`, but prefix values are not hardcoded to role names. Legacy `/admin`, `/employee`, `/profile`, `/security` and `/dashboard` routes redirect to the current canonical workspace when needed.

## Shared responsive layout

Every authenticated route is wrapped by [RoleShell](src/components/layout/role-shell.tsx), which verifies the session and passes its children into [AppShell](src/components/layout/app-shell.tsx). Add new authenticated pages under the protected route group to inherit the sidebar and header automatically.

At widths of 1024px and above, the sidebar starts open and the header button collapses or restores it. Below 1024px, the sidebar starts closed and the menu button opens a modal drawer. The drawer traps focus, locks background scrolling, closes with its close button, Escape, a backdrop click, or a navigation link, and closes when resizing to desktop. Navigation stays filtered by the employee's role. The shared header and page padding adapt to smaller screens.

## Access policy

| Capability | Access |
| --- | --- |
| Workspace routing and assigned menus | Any backend-verified employee role, including administrator-created names |
| Company, employee, department, role and menu management pages/APIs | Admin and Super Admin only |
| Profile, security, personal attendance and team pages | Authenticated employees |
| Customer sessions | Rejected by the employee portal |

Backend aliases `SA` and `AD` are supported. Workspace prefixes never grant administrator privileges. [WorkspacePage](src/features/workspace/workspace-page.tsx) verifies the current prefix and menu assignment for module pages, while administrative page and API guards still check the actual role. Change privileged role policy in [roles.ts](src/config/roles.ts).

[proxy.ts](src/proxy.ts) only checks whether a cookie exists. [dal.ts](src/lib/auth/dal.ts) verifies the current account and role with the backend `/api/v1/auth/me`. Server layouts use `RoleGate`, and protected API handlers use [authorizeApi](src/lib/auth/api-guard.ts) to return JSON 401/403 responses. The backend must also enforce authorization and record-level permissions. Layouts and client context alone are not security boundaries; call the DAL in every new sensitive server data read or action.

Session reads stay under Suspense because this project enables Next.js Cache Components. Server utilities are marked `server-only`.

## Authenticated navigation

All employee roles use the backend-driven sidebar and topbar. `GET /api/menus?position=sidebar` verifies the session and calls `GET /api/v1/menu?format=tree&position=sidebar` using the server-held token. The backend already filters active private menus by the current role's assigned IDs and employee user type. The frontend validates menu structure and local URLs without pruning by old role-specific prefixes.

Cached menus retain fixed page paths. [usePrivateMenus](src/features/menus/queries/use-private-menus.ts) adds `user.role.menuBasePath` only for rendering, so sidebar, topbar and active-state matching use the same resolved URLs. `null` and `/` prefixes use root paths; nested prefixes such as `/operations/warehouse` are supported. The version-2 session cache includes employee ID, role, position and prefix; old role-prefixed caches are discarded.

[WorkspaceLink](src/components/auth/workspace-link.tsx) is the link primitive for fixed page suffixes in feature components. The [catch-all page](src/app/(protected)/[...workspace]/page.tsx) reuses existing page implementations from [workspace/pages](src/features/workspace/pages). Legacy routes are adapters to the same renderer. Unassigned module routes are rejected; sensitive APIs independently authorize operations. Existing unfinished management modules remain clearly labeled placeholders.

The roles list and creation form now use the mounted `/api/v1/role` endpoint through administrator-only `/api/roles` handlers. Role creation supports `menuBasePath`, `loginEnabled` and menu ID selection, including ancestor menus. The form does not add action permissions. Assign a Dashboard menu explicitly if it should be the new role's home page.

## Auth context and queries

[AuthProvider](src/context/auth-context.tsx) wraps both authentication and protected layouts. Protected pages start with a server-verified user. Use `useAuth()` in client components for `user`, `role`, `isAuthenticated`, `isLoading`, `isSubmitting`, `error`, `canAccess`, `login`, `verifyOtp`, `logout`, and `refreshUser`. There is no client-side role setter.

The current user is held in the Query cache and seeded from the server-verified `initialUser` on protected layouts without polling `/api/auth/me` on mount, focus, reconnect, or timers, and without querying `/api/auth/me` on guest auth pages. Explicit `refreshUser()` calls revalidate against `/api/auth/me` and return to login or reload if the session, role name, or workspace prefix changed. Transient session-request errors are available through `error`. Password login stores the returned employee user directly (or fetches `/api/auth/me` when omitted, such as after OTP verification). Successful sign-out cancels requests, clears the Query cache, and performs a full navigation to discard cached pages.

The frontend `/api/auth/continue` and `/api/auth/login` handlers call the backend's employee-specific `/api/v1/auth/emp/continue` and `/api/v1/auth/emp/login` endpoints. These select the Employee schema directly, including when an email also belongs to a customer. They do not use the general customer/user login endpoints. The request bodies remain `{ identifier }` and `{ identifier, password }`, supporting employee email or ARG username. OTP verification uses the existing shared `/api/v1/auth/login/verify-otp` endpoint; session verification uses `/api/v1/auth/me`. The frontend rejects non-employee sessions.

Access/refresh tokens returned by the backend are stored in HttpOnly cookies and removed from browser-readable JSON. Cookie lifetimes follow each token's actual JWT `exp` value, so a 24-hour access token is not discarded after 15 minutes. Token decoding is used only for cookie expiry and renewal scheduling; the backend remains the authority for signature, account and role validation.

Session checks distinguish invalid credentials (401/403) from network failures, malformed service responses and backend 5xx/429 errors. During an outage the protected shell displays a Retry state without clearing cookies or redirecting to login, and API authorization returns a retryable 503. The same cookies can be used after the backend recovers. Private content is not rendered unless backend verification succeeds.

When a refresh cookie exists, expired/missing access cookies are routed through the standalone `/session/renew` page, which renews via a POST route handler and returns to a validated local URL. Protected browser API requests receiving 401 attempt one renewal and retry once; authentication operations and transient/mutation failures are never automatically replayed. In-tab refresh requests are coalesced, Web Locks serialize cross-tab refreshes when available, and the refresh handler coalesces simultaneous uses of the same token in its server process. Network/5xx refresh failures preserve cookies and show Retry; confirmed invalid/expired refresh credentials are cleared and require sign-in.

Employee password login supplies a refresh token. The current shared OTP controller returns only an access token: those sessions still survive backend restarts, but require sign-in after their actual access token expires if no refresh token was supplied. No signing secrets or backend session records are modified by the frontend fix. Users with already-issued short-lived cookies may need to sign in once after deployment if no usable refresh cookie remains.

[QueryProvider](src/providers/query-provider.tsx) uses the [QueryClient factory](src/lib/query/client.ts): each server call gets a fresh client, and browser renders reuse a stable client, including during initial suspension. Defaults are a 30-second stale time, one retry for transient query failures, no retries for HTTP 4xx, and no mutation retries. Caches are memory-only. [Employee hooks](src/features/employees/queries/use-employees.ts) scope reads by user and role, pass cancellation signals, and invalidate employee data after create/update. The employee directory uses these hooks and handles loading, empty, and error states.

[Auth query options](src/features/auth/queries/auth-options.ts) own session reads and login/OTP/logout mutations. [Auth hooks](src/features/auth/queries/use-auth.ts) bind those options to React. The context exposes them to UI and handles navigation. Successful sign-in cancels old reads, removes previous feature data, and updates the existing session query so mounted observers receive the new user.

## Adding a feature

Use [employees](src/features/employees) as the reference:

1. Define domain/request/response types in the feature's `types.ts`.
2. Add service methods under that feature's `services/`, using the shared [apiClient](src/lib/api/client.ts). Keep React and navigation out of services.
3. Add Query hooks under `queries/`. Include user identity, permissions, and any filters in query keys; pass the query's abort signal to reads and invalidate affected keys after writes.
4. Build feature UI in `components/`. Move a component into shared [components](src/components) only when it is useful across domains.
5. Compose the feature UI from a route page. Reuse the same feature for admin/superadmin views and enforce access in the server layout and every sensitive API/action.
6. Add focused tests for data transformations, permissions, or mutation/cache behavior.

Use explicit imports such as `@/features/employees/queries/use-employees`; avoid global feature barrels that mix client code with server-only exports. Features must not import route files. Keep browser services on same-origin `/api` endpoints, and import [server backend utilities](src/lib/api/backend.ts) only from server code. Backend URL configuration lives in [env.server.ts](src/config/env.server.ts), backend endpoint paths in [endpoints.ts](src/lib/api/endpoints.ts), and UI navigation in [navigation.ts](src/config/navigation.ts).

## Existing unfinished features

The department API remains a 501 scaffold. Company and role API routes are connected to their mounted backend endpoints. Personal attendance is implemented; team reporting, administrator management, employee creation/detail and many management modules retain their existing unfinished content. The menu page displays assigned navigation; it does not yet provide a menu editor. The employee list and existing password/OTP flows require a running compatible backend.

## Checks

- `npm run lint`
- `npm run typecheck`
- `npm test`
- `npm run build`

Tests cover the role matrix, API 401/403 behavior, HttpOnly token responses, stale-cookie login routing, API request cancellation/error status, server cache isolation, browser client reuse, retry policy, and sign-in/OTP/sign-out cache lifecycle. Real sign-in and employee integration checks require the backend and test accounts.
