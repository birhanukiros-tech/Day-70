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

### 5. Missing dish update endpoint
- Intended: Clients can update an existing dish.
- Current: PATCH /dishes/:id is not implemented.
- Impact: Dish updates are not available through the API.
- Planned: Day 73.

### 6. Order deletion authorization
- Intended: Order actions follow the ownership and order policy rules.
- Current: DELETE /orders/:id is restricted to staff.
- Impact: The deletion rule differs from the intended order policy.
- Planned: Day 73.

### 7. Support message ownership
- Intended: Each support message is associated with its sender.
- Current: SupportMessageRecord has no userId field.
- Impact: Messages cannot be reliably associated with individual users.
- Planned: Day 74.

## Priority 3 — Reliability and verification

### 8. Newman regression suite
- Missing: A verified passing full API regression run.
- Why: The Day 69 run reported failed requests and assertions.
- Impact: Full API behavior is not yet proven by automation.
- Planned: Fix remaining collection issues before final review.

### 9. Integration-test coverage
- Missing: A verified end-to-end test run covering the complete application.
- Why: Unit tests do not prove every module works together.
- Impact: Cross-module regressions may go undetected.
- Planned: During the capstone build and review.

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
