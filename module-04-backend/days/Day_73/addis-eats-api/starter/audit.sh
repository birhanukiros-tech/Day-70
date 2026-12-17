#!/usr/bin/env bash
run_check() {
  result=$(eval "$2" 2>/dev/null || true)
  count=$(printf '%s\n' "$result" | sed '/^$/d' | wc -l)
  echo "===== $1 | COUNT: $count ====="
  [ -n "$result" ] && printf '%s\n' "$result"
  return 0
}
run_check "process.env outside config" "grep -rn 'process\.env' src/ | grep -v config"
run_check "localhost" "grep -rn 'localhost' src/"
run_check "TODO/FIXME/XXX" "grep -rn 'TODO\|FIXME\|XXX' src/"
run_check "console.log" "grep -rn 'console\.log' src/"
run_check "ApiKeyGuard" "grep -rn 'ApiKeyGuard' src/"
run_check "Exception contradictions" "grep -rn 'ForbiddenException\|NotFoundException' src/"
run_check "HttpException outside filters" "grep -rn 'HttpException' src/ | grep -v filters"
run_check "Money formatting duplication" "grep -rn 'santim\| 100\|toFixed(2)' src/"
run_check "forwardRef" "grep -rn 'forwardRef' src/"
