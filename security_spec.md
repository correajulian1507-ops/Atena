# Security Specification & Threat Model (Ruta SENA)

## 1. Data Invariants
1. **Single Admin Privilege**: Only the bootstrapped single administrator (`correajulian1507@gmail.com` with `email_verified == true`) or explicitly registered docs in `/admins/{uid}` can list all apprentices, read any apprentice's activities/media, or update `reviewStatus` / `reviewFeedback`.
2. **Apprentice Isolation**: Each apprentice (`request.auth.uid`) can only read, create, update, and delete their own `/apprentices/{uid}`, `/apprentices/{uid}/private/info`, `/activities/{activityId}`, and `/mediaResources/{resourceId}` documents.
3. **Immutable Ownership & Timestamps**: `ownerId`, `uid`, and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` must equal `request.time`.
4. **Terminal Review Lock**: Once an activity reaches `reviewStatus == 'aprobada'`, the apprentice cannot alter or delete it; only the single administrator can modify or re-open it.
5. **PII Isolation**: Apprentice emails are isolated inside `/apprentices/{uid}/private/info`, readable strictly by the owner or the single administrator.

## 2. Dirty Dozen Adversarial Payloads
1. Apprentice attempts to set `reviewStatus: "aprobada"` on activity creation -> Rejected (`incoming().reviewStatus == 'sin_revisar'`).
2. Apprentice attempts to update `reviewStatus` or `reviewFeedback` on own activity -> Rejected (not in apprentice `affectedKeys().hasOnly(...)`).
3. Apprentice attempts to create an activity with `ownerId: "other-uid"` -> Rejected (`incoming().ownerId == request.auth.uid`).
4. Apprentice attempts to list all `/activities` without `where('ownerId', '==', uid)` -> Rejected (`allow list` requires `isAdmin() || resource.data.ownerId == request.auth.uid`).
5. Apprentice attempts to write a shadow field `isVerified: true` -> Rejected (`keys().hasOnly(...)` and `affectedKeys().hasOnly(...)`).
6. User with unverified email (`email_verified: false`) claiming admin email attempts read/write -> Rejected (`request.auth.token.email_verified == true`).
7. Apprentice attempts to inject a 2KB string as `{activityId}` -> Rejected (`isValidId()` <= 128 chars & regex).
8. Apprentice attempts to register themselves in `/admins/{uid}` -> Rejected (`allow write: if isAdmin()`).
9. Apprentice attempts to edit an activity already marked `reviewStatus == 'aprobada'` -> Rejected (terminal state lock).
10. Apprentice attempts to spoof `createdAt` or `updatedAt` with past timestamp -> Rejected (`== request.time`).
11. Apprentice attempts to read another apprentice's `/apprentices/{otherUid}/private/info` -> Rejected (`isOwner(userId) || isAdmin()`).
12. Apprentice attempts to submit unbounded array of 500 checklist items -> Rejected (`data.checklist.size() <= 20`).
