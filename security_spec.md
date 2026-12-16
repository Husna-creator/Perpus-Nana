# Lentera Pustaka Firestore Security Specification

## 1. Data Invariants
1. **Identity & Member Card**: A member document `/members/{memberId}` can only be created when `memberId == request.auth.uid`, `data.uid == request.auth.uid`, `email_verified == true`, `maxBorrowLimit == 3`, and `activeLoanCount == 0`.
2. **PII Isolation**: Member email addresses are stored exclusively in `/members/{memberId}/private/contact` and can only be read by the owner or verified library admin (`itsnauna@gmail.com` or `/admins/{uid}`).
3. **Atomic Borrowing (7-Day Limit, Max 3 Books, Stock Guard)**: Creating `/loans/{loanId}` requires an atomic batch that simultaneously decrements `books/{bookId}.availableCopies` by 1 (requiring `availableCopies > 0`) and increments `members/{uid}.activeLoanCount` by 1 (requiring `activeLoanCount < 3`).
4. **Atomic Return & Terminal State Lock**: Updating `/loans/{loanId}` to `status: 'dikembalikan'` is only allowed once (while `existing().status == 'aktif'`) and must atomically increment `books/{bookId}.availableCopies` by 1 and decrement `members/{memberId}.activeLoanCount` by 1. Once `dikembalikan`, non-admin writes are blocked.
5. **Catalog Administration**: Only verified admins can add, edit, or delete `/books/{bookId}` documents, except for the atomic `availableCopies` ±1 circulation step paired with a valid `/loans/{loanId}` transition.
6. **Query Enforcement**: Non-admin list queries on `/loans` must filter by `memberId == request.auth.uid`. Non-admin list queries on `/members` are denied.

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. **Unverified / Unauthenticated Member Create**: Creating `/members/u1` without `request.auth != null` or `email_verified == true`.
2. **Member Limit Escalation**: Creating `/members/u1` with `maxBorrowLimit: 99` or `activeLoanCount: -5`.
3. **Shadow Field Injection on Member**: Creating `/members/u1` with extra field `isAdmin: true`.
4. **Cross-User Loan Creation**: User A creating `/loans/l1` with `memberId: "userB"`.
5. **Orphaned Loan Without Atomic Stock Decrement**: User A creating `/loans/l1` without updating `books/{bookId}.availableCopies` in the same batch.
6. **Exceeding 3-Book Borrow Cap**: Creating `/loans/l4` when `members/{uid}.activeLoanCount == 3`.
7. **Borrowing Out-of-Stock Book**: Creating `/loans/l1` when `books/{bookId}.availableCopies == 0`.
8. **Mutating Returned Loan (Terminal State Bypass)**: Updating `/loans/l1` when `existing().status == 'dikembalikan'` back to `'aktif'`.
9. **Non-Admin Catalog Tampering**: Regular member updating `books/b1.title` or `books/b1.totalCopies`.
10. **PII Leakage via Member List**: Regular member running `list` on `/members` or `get` on `/members/otherUid/private/contact`.
11. **ID Poisoning**: Creating `/books/<200-char-invalid-id>` or `/users/u1/notes/invalid$id`.
12. **Client Timestamp Forgery**: Creating `/loans/l1` with `borrowedAt` not equal to `request.time`.
