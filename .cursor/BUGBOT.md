# Bugbot review rules

Review this repository only for real bugs, security issues, and broken builds.

- Flag incorrect runtime behavior, type errors, failing lint/typecheck/test/build, leaked secrets, and unsafe handling of `VITE_*` values or Supabase secrets.
- Skip style nitpicks, naming preferences, and speculative edge cases in local development scripts such as `scripts/setup.sh` and `scripts/link-node-platforms.mjs`.
- Do not ask for drive-by refactors of the map UI, GIS notebooks, or Python requirements unless they break the Node/TS checks.
