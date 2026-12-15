# Day 70 — Integration Audit

| # | Check | Before | After | Note |
|---|---|---:|---:|---|
| 1 | process.env outside config | 9 | 0 | Moved to ConfigService and validated configuration. |
| 2 | localhost in src | 0 | 0 | No matches. |
| 3 | TODO/FIXME/XXX | 0 | 0 | No matches. |
| 4 | console.log | 2 | 2 | OpenAPI export and AI evaluation output are intentional. |
| 5 | ApiKeyGuard | 0 | 0 | No legacy guard references found. |
| 6 | ForbiddenException/NotFoundException | 15 | 15 | Review candidates; not all are defects. |
| 7 | HttpException outside filters | 0 | 0 | No matches. |
| 8 | santim/100/toFixed(2) | 11 | 11 | Broad search includes unrelated numeric uses; inspect before changing. |
| 9 | forwardRef | 3 | 0 | Removed the circular module dependency. |
| 10 | Route exposure review | Pending | Pending | Manual controller-by-controller review remains. |
| 11 | DTO and whitelist review | Pending | Pending | Global whitelist is enabled; every DTO still needs review. |
| 12 | Module dependency review | 10 modules | 10 modules | Graph recorded in MODULES.md; no forwardRef remains. |

Counts are grep results, not automatic proof of defects. Manual checks remain open where marked Pending.
