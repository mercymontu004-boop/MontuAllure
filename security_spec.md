# MONTU ALLURE — Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Default Deny**: Any unspecified path (including `/test/connection`) is strictly denied for read and write.
2. **Public Catalogue / Admin Writes**: `/products/{productId}` and `/siteConfig/main` are publicly readable (storefront data contains zero customer PII), and writable only by verified admins (`email_verified == true` AND either `email == 'mercymontu25@gmail.com'` or an existing `/admins/{uid}` document).
3. **Order PII Isolation**: `/orders/{orderRef}` holds customer full name, phone, and street address. Only verified admins may `get`, `list`, `update`, or `delete` orders.
4. **Validated Customer Checkout**: Unauthenticated shoppers may `create` an order document ONLY when `status == 'pending'`, `orderRef` matches the doc ID, all required fields exist with strict size/type bounds, no extra shadow fields exist, and `createdAt == updatedAt == request.time`.
5. **Immutable Audit Fields**: On order updates, `createdAt` is immutable, `updatedAt == request.time`, and only `['status', 'updatedAt']` may change.
6. **Privilege Escalation Prevention**: `/admins/{userId}` denies all client writes.

## 2. Dirty Dozen Adversarial Payloads
1. **Unverified Admin Spoof**: Sign in with `email: 'mercymontu25@gmail.com'`, `email_verified: false` -> write `/products/ma-shoe-01` -> **DENY**.
2. **Non-Admin Catalogue Tamper**: Sign in with `email: 'attacker@example.com'`, `email_verified: true` -> update `/products/ma-shoe-01` price to `0` -> **DENY**.
3. **Shadow Field Injection on Product**: Admin creates `/products/test-1` with extra key `isSystemVerified: true` -> **DENY**.
4. **ID Poisoning**: Create `/products/` with doc ID containing spaces or 200-char string -> **DENY**.
5. **PII Leak (Get)**: Non-admin or signed-out user calls `get('/orders/MA-2027-001')` -> **DENY**.
6. **PII Leak (List)**: Non-admin or signed-out user queries `list('/orders')` -> **DENY**.
7. **Order Status Spoofing on Create**: Shopper creates order with `status: 'delivered'` -> **DENY**.
8. **Order Timestamp Spoofing**: Shopper creates order with `createdAt: '2020-01-01T00:00:00Z'` instead of `request.time` -> **DENY**.
9. **Order Shadow Field Injection**: Shopper creates order with extra `discountApproved: true` -> **DENY**.
10. **Order Value Poisoning**: Admin updates order with `status: 99999` or `status: 'hacked'` -> **DENY**.
11. **Order Mutation Beyond Status**: Admin updates order attempting to alter `totalNgn` or `customer.phone` -> **DENY**.
12. **Self-Assigned Admin Role**: Any signed-in user creates `/admins/{theirUid}` with `role: 'owner'` -> **DENY**.
