# Security Specification: Pindi Bhattian Guide

## 1. Data Invariants
1. Every `/listings/{listingId}` document must have a single valid `primaryCategory` (`education`, `shops`, or `services`), valid string length limits matching `firebase-blueprint.json`, `ownerUid == request.auth.uid` on creation, and server timestamps (`createdAt == request.time`, `updatedAt == request.time`).
2. Users cannot self-assign `isFeatured: true` or `verified: true` on listing creation unless they are an admin (`isAdmin()`).
3. Every `/listings/{listingId}/reviews/{reviewId}` document must reference an existing parent `/listings/{listingId}` via `exists()`, enforce `listingId == listingId`, `authorUid == request.auth.uid`, and `rating` between `1` and `5`.
4. Private user state `/users/{userId}/promotionProgress/{progressId}` is strictly isolated to `userId == request.auth.uid`, with bounded array sizes (`completedTaskIds.size() <= 40`).
5. Personal user PII (`email`, private phone) is never stored on public `listings` or `reviews`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated listing create**: Anonymous client attempts `create` on `/listings/shop_1` -> `PERMISSION_DENIED`.
2. **Identity spoofing on listing create**: User A creates `/listings/shop_2` with `ownerUid: "user_B"` -> `PERMISSION_DENIED`.
3. **Self-featuring privilege escalation**: Regular user creates `/listings/shop_3` with `isFeatured: true` -> `PERMISSION_DENIED`.
4. **Self-verifying privilege escalation**: Regular user creates `/listings/shop_4` with `verified: true` -> `PERMISSION_DENIED`.
5. **Shadow / ghost field injection**: User creates `/listings/shop_5` with extra key `adminApproved: true` -> `PERMISSION_DENIED`.
6. **Category schema violation**: User creates `/listings/shop_6` with `primaryCategory: "all"` or array of categories -> `PERMISSION_DENIED`.
7. **Timestamp spoofing**: User creates `/listings/shop_7` with backdated `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
8. **ID poisoning**: User creates `/listings/bad$id..with/chars` -> `PERMISSION_DENIED`.
9. **Orphaned review creation**: User creates review under `/listings/nonexistent/reviews/rev_1` -> `PERMISSION_DENIED`.
10. **Review rating out of bounds**: User creates review with `rating: 99` or `rating: 0` -> `PERMISSION_DENIED`.
11. **Non-owner listing update**: User B tries to update `hours` or `ownerUid` on User A's listing -> `PERMISSION_DENIED`.
12. **Cross-user private progress read/write**: User B tries to read or write `/users/userA/promotionProgress/default` -> `PERMISSION_DENIED`.
