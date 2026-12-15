# Known Gaps — Addis Eats API

## 1. No persistent database
- Missing: repositories currently use in-memory storage.
- Why: Module 4 uses in-memory implementations.
- Impact: application data resets when the process restarts.
- When: Module 5 database integration.

## 2. Newman regression suite is not green
- Missing: a verified passing full API regression run.
- Why: the Day 69 run reported failed requests and assertions.
- Impact: full API behavior is not yet proven by automation.
- When: fix the remaining collection issues before final review.

## 3. Orphan cleanup volume verification
- Missing: a demonstrated cleanup run against a realistic upload volume.
- Why: the scheduler exists, but volume behavior has not been verified.
- Impact: cleanup reliability under load remains unknown.
- When: before production deployment.

## 4. Multi-instance rate-limit storage
- Missing: shared Redis-backed throttler counters.
- Why: the current throttler configuration uses its default storage.
- Impact: separate application instances may count requests independently.
- When: before running multiple API instances.

## 5. Integration-test coverage
- Missing: a verified end-to-end test run covering the complete application.
- Why: the current unit suite does not prove every module works together.
- Impact: cross-module regressions may go undetected.
- When: complete during the capstone build and review.
