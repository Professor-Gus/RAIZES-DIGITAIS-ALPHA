# Pixel Run Firestore Security Specification

## 1. Data Invariants
- `pixelRunMatches/{matchId}` records are append-only: no client can update or overwrite an existing match (`allow update: if false`), eliminating score editing and duplicate writes for a given `matchId`.
- Every `score` equals `distanceMeters` (`score == distanceMeters`), is bounded to `[0, 100000]`, and cannot exceed the physical engine maximum speed (`distanceMeters <= durationSeconds * 25 + 3`).
- `playedAt` and `updatedAt` must equal `request.time` (server timestamps only).
- `unit` is strictly restricted to the 4 official units (`Maker São Roque`, `Maker Barueri`, `Maker Santana`, `WIT`) and `characterId` to `wit` or `maker`.
- `pixelRunPlayers/{playerId}` writes must occur atomically alongside a new `pixelRunMatches` document (`existsAfter` + `getAfter`), cannot change `participantName` or `unit`, increment `matchesPlayed` strictly by `+1`, and never decrease `bestScore`.
- Deletion (`allow delete`) is strictly restricted to verified admins (`isAdmin()`).

## 2. Adversarial Payloads Blocked by Rules
1. Forged score > 100,000 or negative score -> blocked by `score >= 0 && score <= 100000`.
2. Score mismatch (`score != distanceMeters`) -> blocked by `distanceMeters == score`.
3. Instant fake high score (`distanceMeters: 5000, durationSeconds: 1`) -> blocked by physics speed invariant.
4. Invalid unit (`"Outro"`) or character (`"mario"`) -> blocked by enum check.
5. Client-forged timestamp (`playedAt != request.time`) -> blocked by temporal integrity check.
6. Shadow/ghost field injection (`isAdmin: true`) -> blocked by `keys().hasOnly(...)`.
7. Updating or overwriting an existing match score -> blocked by `allow update: if false`.
8. Updating `pixelRunPlayers` without an atomic valid `pixelRunMatches` batch write -> blocked by `existsAfter` + `getAfter`.
9. Lowering a participant's `bestScore` -> blocked by monotonic `bestScore` check.
10. Changing a participant's `unit` or `participantName` on update -> blocked by immutability & `affectedKeys().hasOnly(...)`.
11. Deleting leaderboard history as a regular user -> blocked by `isAdmin()`.
12. Unverified email claiming admin -> blocked by `email_verified == true`.
