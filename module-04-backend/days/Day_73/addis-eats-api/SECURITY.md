
# Addis Eats API — Day 73 Security Review

## 1. Authorization Improvements

| # | Endpoint / Feature | Authorization Rule | Status |
|---|---|---|---|
| 1 | POST /restaurants | Staff only | IMPLEMENTED |
| 2 | GET /restaurants | Public access | IMPLEMENTED |
| 3 | GET /restaurants/:id | Public access | IMPLEMENTED |
| 4 | POST /dishes | Restaurant owner or staff; ownership verified | IMPLEMENTED |
| 5 | PATCH /dishes/:id | Restaurant owner or staff; ownership verified | IMPLEMENTED |
| 6 | GET /support-messages/:id | Staff only | IMPLEMENTED |
| 7 | POST /support-messages | Public submission | IMPLEMENTED |
| 8 | POST /restaurants/:id/image | Restaurant owner or staff; ownership verified | IMPLEMENTED |
| 9 | POST /dishes/:id/image | Restaurant owner or staff; ownership verified | IMPLEMENTED |
| 10 | GET /restaurants/:id/orders | Order policy and role restrictions | IMPLEMENTED |

## 2. Authorization Policies

### Order Policy
- Staff can access and manage orders.
- Customers can read their own orders.
- Customers can cancel their own pending orders.
- Assigned couriers can access their assigned orders.
- Couriers can update status only when the order is in an allowed state.
- Restaurant owners can access orders belonging to their restaurant.

### Restaurant and Dish Policy
- Restaurant owners can manage resources belonging to their own restaurant.
- Staff can manage resources across restaurants.
- Unauthorized cross-restaurant access is rejected.

### Image Upload Policy
- Restaurant image uploads require restaurant ownership or staff access.
- Dish image uploads require ownership of the dish's restaurant or staff access.
- Image validation enforces a 2 MB limit and JPEG, PNG, or WebP formats.

### Support Message Policy
- Support message submission remains public.
- Support message retrieval is restricted to staff.
- Sender ownership and user association remain future work.

## 3. Automated Test Results

### Unit Tests
- Test files: 13 passed.
- Tests: 56 passed.

### End-to-End Tests
- Test files: 2 passed.
- Tests: 7 passed.

Verified order authorization scenarios:
- Unauthenticated request receives 401.
- Customer request receives 403.
- Courier request receives 403.
- Restaurant owner can access their restaurant's orders.
- Staff can access the orders.
- Restaurant owner cannot access another restaurant's orders.

### Build
- `npm run build`: PASS.

## 4. Security Findings and Remaining Gaps

| ID | Finding | Priority | Status |
|---|---|---|---|
| SEC-01 | Full route-by-role authorization matrix (9 routes × 5 roles) | High | OPEN |
| SEC-02 | Thirteen security attack checks | High | OPEN |
| SEC-03 | Support messages are not associated with their sender | High | OPEN |
| SEC-04 | Full authorization E2E coverage for all protected routes | High | OPEN |
| SEC-05 | Shared rate-limit storage for multiple production instances | Medium | OPEN |

## 5. Day 73 Completion Summary

- Restaurant creation restricted to staff.
- Dish creation protected by role and restaurant ownership.
- Dish updates protected by DishPolicyGuard.
- Support message retrieval restricted to staff.
- Restaurant image uploads protected by ownership checks.
- Dish image uploads protected by ownership checks.
- Existing unit and E2E test suites pass.
- Complete authorization matrix and security attack verification remain in progress.
