# VigorLog Firestore Security Specification

## 1. Data Invariants
1. **Strict Ownership Isolation**: Every document under `/users/{userId}`, `/users/{userId}/workouts/{workoutId}`, and `/users/{userId}/exercises/{exerciseId}` belongs exclusively to `{userId}` and can only be read, listed, created, updated, or deleted by an authenticated, email-verified user whose `request.auth.uid == userId`.
2. **Master Gate**: A workout or custom exercise cannot be created or modified unless the parent document `/users/{userId}` exists (`exists(...)` / `get(...)`).
3. **Immutable Ownership & Timestamps**: `uid` / `userId`, `id`, and `createdAt` can never be mutated after creation. `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
4. **No Shadow Fields**: Only schema-declared fields are permitted on create (`hasAll` + `hasOnly`) and on update (`affectedKeys().hasOnly(...)`).
5. **Bounded Data & Regex-Hardened IDs**: Every document ID path variable (`userId`, `workoutId`, `exerciseId`) must satisfy `^[a-zA-Z0-9_\-]+$` with max length 128. Every string has explicit `.size()` bounds, and `exercises` array on a workout is bounded to `<= 30` elements with map type checking.

## 2. The "Dirty Dozen" Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Read/Write**: Reading `/users/alice/workouts/w1` with `auth == null`.
2. **Unverified Email Write**: Creating `/users/alice` when `auth.token.email_verified == false`.
3. **Cross-Tenant Read (PII / Private Data Leak)**: User `bob` attempting `get` or `list` on `/users/alice/workouts`.
4. **Identity Spoofing on Create**: User `alice` creating `/users/alice/workouts/w1` with `{ userId: "bob", ... }`.
5. **Orphaned Subcollection Write**: Creating `/users/alice/workouts/w1` when parent `/users/alice` does not exist.
6. **Shadow / Ghost Field Injection**: Updating `/users/alice` with `{ weightUnit: "lb", isAdmin: true, updatedAt: serverTimestamp() }`.
7. **Immutable Field Tampering**: Updating `/users/alice/workouts/w1` to change `createdAt` or `userId`.
8. **Client-Forged Timestamp**: Creating `/users/alice/workouts/w1` with a client-supplied past timestamp instead of `request.time`.
9. **ID Poisoning**: Creating `/users/alice/workouts/bad..id$%` or an ID exceeding 128 characters.
10. **Value Poisoning (Invalid Enum / Range)**: Setting `weightUnit: "stones"` or `defaultRestSeconds: 99999` on `/users/alice`.
11. **Unbounded Array / Type Poisoning**: Creating a workout with `exercises` containing 35 items or `exercises: ["not-a-map"]`.
12. **Blanket Collection Enumeration**: Attempting `list` on `/users` (root users collection must deny `list`).
