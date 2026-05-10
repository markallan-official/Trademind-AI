# Security Specification - TradeMind AI

## Data Invariants
1.  **Ownership:** A user can only read, create, update, or delete their own trades and insights (`resource.data.userId == request.auth.uid`).
2.  **Immutability:** `userId` and `createdAt` must be immutable after creation.
3.  **Integrity:** Trades must have a valid symbol, direction, and status.
4.  **Relational:** Insights should ideally point to a trade that the user owns (verification via `get`).

## The "Dirty Dozen" Payloads

1.  **Identity Spoofing (Trade):** Create a trade with `userId` of another user.
2.  **Identity Spoofing (Insight):** Create an insight with `userId` of another user.
3.  **Ghost Field (Trade):** Update a trade adding an `adminVerified: true` field.
4.  **Terminal State Bypass:** Update a 'Closed' trade to change its `profit` after it was finalized.
5.  **Junk ID Poisoning:** Attempt to create a trade with a 2KB string as `tradeId`.
6.  **Negative Risk:** Create a trade with `riskPercent: -50`.
7.  **Excessive Risk:** Create a trade with `riskPercent: 1000`.
8.  **Orphaned Insight:** Create an insight for a `tradeId` that doesn't exist or belongs to someone else.
9.  **Timestamp Fraud:** Provide a `createdAt` in the future or past instead of `serverTimestamp()`.
10. **PII Leak:** Attempt to list all `insights` without a `userId` filter (Read rule should catch this).
11. **Type Mismatch:** Update `symbol` from a string to a boolean.
12. **Shadow Admin:** Attempt to delete someone else's trade while signed in as a standard user.

## Test Runner Logic (Draft)
The rules must ensure:
- `allow create/update`: `isValidTrade(incoming())`
- `allow read/list`: `resource.data.userId == request.auth.uid`
- `allow delete`: `resource.data.userId == request.auth.uid`
