# Addis Eats API — Consolidated Gaps and Implementation Plan

> Prioritized on Day 71. This combines the design divergences and audit gaps to guide Days 72–74.

## Priority 1 — Core data correctness

### 1. Order total calculation
- Intended: The server calculates the total from order lines.
- Current: Order creation accepts the supplied totalSantim.
- Impact: Incorrect or manipulated totals may be stored.
- Planned: Day 72.

### 2. OrderLine data model
- Intended: Each order line stores dishId, quantity, and unitPriceSantim.
- Current: Order dishes are stored in an embedded array without a separate OrderLine entity.
- Impact: Order history and quantity-based calculations are limited.
- Planned: Day 72.

### 3. Persistent database
- Missing: Repositories currently use in-memory storage.
- Why: Module 4 uses in-memory implementations.
- Impact: Application data resets when the process restarts.
- Planned: Module 5 database integration.

## Priority 2 — API completeness and security

### 4. Dish collection pagination
- Intended: Collection endpoints return a consistent paginated response.
- Current: GET /dishes returns a bare array.
- Impact: The endpoint does not follow the documented collection response standard.
- Planned: Day 72.

### 5. Dish update endpoint
- Intended: Clients can update an existing dish.
- Previous gap: PATCH /dishes/:id was missing.
- Current: PATCH /dishes/:id is implemented with DishPolicyGuard and ownership verification.
- Impact: Cross-restaurant updates are restricted.
- Status: IMPLEMENTED — Day 73.

### 6. Order deletion authorization
- Intended: Order actions follow defined ownership and role policies.
- Current: DELETE /orders/:id is restricted to staff.
- Impact: The deletion rule should be reviewed against the intended order policy.
- Status: IMPLEMENTED — policy design review remains.

### 7. Support message ownership
- Intended: Each support message is associated with its sender.
- Current: SupportMessageRecord has no userId field.
- Impact: Messages cannot be reliably associated with individual users.
- Planned: Day 74.

## Priority 3 — Reliability and verification

### 8. Newman regression suite
- Previous Newman run: 60 requests, 51 assertions passed, zero failures.
- Day 73 authorization collection: 10 requests prepared and individually exercised.
- Current: Full collection execution still has failures involving rate limiting, reused order data, and courier authentication.
- Impact: A clean full API regression run is not yet verified.

### 9. Integration-test coverage
- Previous E2E run: 119 tests passed across 3 files.
- Later test suite: 69 tests passed across 15 files.
- Current: Automated tests have passed, but complete cross-module regression verification remains outstanding.
- Planned: Final capstone review.
### 10. Multi-instance rate-limit storage
- Missing: Shared Redis-backed throttler counters.
- Why: The current throttler configuration uses its default storage.
- Impact: Separate application instances may count requests independently.
- Planned: Before running multiple API instances.

### 11. Orphan cleanup volume verification
- Missing: A demonstrated cleanup run against a realistic upload volume.
- Why: The scheduler exists, but volume behavior has not been verified.
- Impact: Cleanup reliability under load remains unknown.
- Planned: Before production deployment.

## Priority 4 — Final design verification

### 12. Order status machine documentation
- Intended: Documentation accurately represents every allowed status transition.
- Current: The actual code includes READY and its associated transitions; the design must remain synchronized with the transition map.
- Impact: Incorrect documentation can mislead developers implementing order workflows.
- Planned: Day 72.

---

## Day 72–74 execution order

1. Correct order data and total calculation.
2. Improve dish collection pagination.
3. Align the order status documentation with the implementation.
4. Complete the missing dish update route.
5. Review order deletion authorization.
6. Add support message ownership.
7. Verify regression tests and integration coverage.
8. Address infrastructure and production-readiness gaps when applicable.

## Day 74 — Remaining Gaps

1. **Order request tracing:** Request IDs are propagated from the HTTP request into notification queue data and processor logs. Full end-to-end verification with valid authentication credentials remains pending.
2. **Order cancellation policy:** DELETE /orders/:id currently uses staff-role authorization rather than the intended order-ownership policy.
3. **Support message ownership:** SupportMessageRecord does not yet include a userId field.
4. **Relational order lines:** Orders still store dishes in an embedded array instead of separate OrderLine records.

These items are documented as remaining work. They should not be considered completed until implemented and verified.