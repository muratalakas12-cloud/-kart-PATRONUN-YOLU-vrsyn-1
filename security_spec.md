# Security Specification — Üç Zarf Firestore Rules (Phase 0)

## 1. Data Invariants
1. **User Profile Privacy (`/users/{userId}`)**:
   - Only the authenticated, email-verified owner (`request.auth.uid == userId`) can `get`, `create`, or `update` their own profile document.
   - `list` is strictly denied (`allow list: if false;`) to prevent PII (`email`) enumeration.
   - `uid` and `createdAt` are immutable after creation; `updatedAt` must equal `request.time`.
2. **Cloud Game Saves (`/users/{userId}/saves/{saveId}`)**:
   - Master Gate: Parent `/users/{userId}` document must exist before any save read/write.
   - `ownerId` must strictly equal `request.auth.uid` and `userId`; `saveId` must match the document path variable and pass `isValidId()`.
   - Arrays (`debts`, `currentEnvelopes`, `expenseHistory`, `recentLogs`, `stats.history`) are strictly bounded in size and type-checked.
   - `ownerId`, `saveId`, and `createdAt` are immutable on updates.
3. **Leaderboard (`/leaderboard/{userId}`)**:
   - Contains zero PII (`email` forbidden via `hasOnly`).
   - Only email-verified authenticated users can `get`/`list` entries, and `allow list` validates `resource.data` directly.
   - Users can only `create`, `update`, or `delete` their own `/leaderboard/{uid}` document (`uid == request.auth.uid`).

## 2. The "Dirty Dozen" Payloads
1. **Unauthenticated read on `/users/uid1`**: `auth: null` -> `PERMISSION_DENIED`.
2. **Cross-user PII read on `/users/uid2` by `uid1`**: `auth.uid: "uid1"` -> `PERMISSION_DENIED`.
3. **Collection list attempt on `/users`**: `list /users` -> `PERMISSION_DENIED`.
4. **Shadow field injection on `/users/uid1`**: payload includes `isAdmin: true` -> `PERMISSION_DENIED` (`hasOnly` rejection).
5. **Unverified email spoofing on `/users/uid1`**: `email_verified: false` -> `PERMISSION_DENIED`.
6. **Impersonation create on `/users/uid1/saves/current`**: `ownerId: "uid2"` while `auth.uid: "uid1"` -> `PERMISSION_DENIED`.
7. **Orphaned save create without `/users/uid1` parent**: `exists(/users/uid1) == false` -> `PERMISSION_DENIED`.
8. **Path variable ID poisoning on `/users/uid1/saves/bad$id!`**: invalid regex -> `PERMISSION_DENIED`.
9. **Oversized array DoS on `/users/uid1/saves/current`**: `debts` length 150 (`> 100`) -> `PERMISSION_DENIED`.
10. **Client-forged timestamp on save create**: `createdAt: 2020-01-01` (`!= request.time`) -> `PERMISSION_DENIED`.
11. **Invalid phase state injection on save update**: `phase: "HACKED"` -> `PERMISSION_DENIED`.
12. **Cross-user leaderboard tamper on `/leaderboard/uid2` by `uid1`**: `auth.uid: "uid1"` -> `PERMISSION_DENIED`.
