# Verification

- Before pushing run `npm run check:push` for the direct API guard and TypeScript in both packages.
- Run `npm run verify` for lint and the project checks below. Check every failed command, including earlier failures if later checks passed.
- On a PR, CI checks changed application sources with ESLint and Prettier. To reproduce after fetching upstream, run `node scripts/check-files.cjs --diff <full-upstream-main-sha>` using the output of `git rev-parse upstream/main`.
- Generate Prisma first. Run Jest serially, the API build and Expo public configuration validation. For UI changes launch Android and iOS where available. Check a small screen, offline state, denied permissions and navigation back. Record the device and OS. A config check alone does not exercise a device.

## Evidence for review

Reproduce the defect before changing code. Add a deterministic test with isolated fixtures. Check allowed, invalid and denied cases. Include commands and actual results in the PR. Report unavailable services separately from failures. Do not suppress warnings, lower assertions or regenerate unrelated snapshots.



The required verify job runs the complete project suite. Both lint failures and build failures block verification. Run all checks before requesting review.
