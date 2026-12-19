# Security Specification — Mavericks Tech App Catalogue

## 1. Data Invariants

1. **Owner-Only Settings**: A user settings document at `/users/{userId}/private/settings` may only be read or written by the authenticated, email-verified user whose `request.auth.uid == userId` and `incoming().ownerId == request.auth.uid`.
2. **Strict Settings Schema**: `themePreset` must be `'glossy'` or `'classic'`; `colorMode` must be `'light'`, `'dark'`, or `'system'`; `updatedAt` must equal `request.time`; no extra shadow fields are allowed.
3. **Restricted Private Apps**: Documents under `/privateApps/{appId}` (and server route `GET /api/private-apps`) may only be read when the caller is authenticated with Google, `email_verified == true`, and `email == 'gabrillo2010@gmail.com'`.
4. **No Client-Exposed Secrets or Private Apps**: The restricted app entries (`Fintech Architect`, `Nexus`, `SCM`) are never embedded in `index.html` or static browser assets.

## 2. The Dirty Dozen Negative Test Payloads

1. Unauthenticated `get` on `/users/uid123/private/settings` -> `PERMISSION_DENIED`.
2. Authenticated User A `get` on `/users/userB/private/settings` -> `PERMISSION_DENIED`.
3. Unverified email user `create` on `/users/uid123/private/settings` -> `PERMISSION_DENIED`.
4. Identity spoofing: `create` on `/users/userA/private/settings` with `{ ownerId: "userB", themePreset: "glossy", colorMode: "dark", updatedAt: serverTimestamp() }` -> `PERMISSION_DENIED`.
5. Shadow field injection: `create` with extra field `{ isAdmin: true }` -> `PERMISSION_DENIED`.
6. Invalid enum value: `{ themePreset: "neon-slop", colorMode: "dark" }` -> `PERMISSION_DENIED`.
7. Client timestamp spoofing: `updatedAt: "2020-01-01T00:00:00Z"` -> `PERMISSION_DENIED`.
8. Unauthenticated `get` or `list` on `/privateApps` -> `PERMISSION_DENIED`.
9. Authenticated non-owner (`other@gmail.com`, verified) `get` or `list` on `/privateApps` -> `PERMISSION_DENIED`.
10. Email spoofing: `email == "gabrillo2010@gmail.com"` with `email_verified == false` on `/privateApps` -> `PERMISSION_DENIED`.
11. Resource poisoning: `appId` longer than 128 chars or containing invalid characters on `/privateApps/{appId}` -> `PERMISSION_DENIED`.
12. Value poisoning on update: updating `name` to a non-string or >120 chars on `/privateApps/{appId}` -> `PERMISSION_DENIED`.

## 3. Verification Checkpoints

- ESLint check with `@firebase/eslint-plugin-security-rules` returns zero errors.
- Unauthenticated `GET /api/private-apps` returns `401`.
- Forged/invalid Bearer token on `GET /api/private-apps` returns `401`.
- `index.html` contains zero occurrences of `fintecharchitect`, `com.maverick.nexus`, or `com.maverick.mlscm`.
