# Project rules

- Complete mandatory password changes through the existing authenticated Edge Function, then refresh persisted tokens and verify user metadata with Auth before completing the flow; cached session metadata can retain the temporary-password flag.
- Keep password-change regression tests alongside the shared flow utility and run them with `bun test src/utils/passwordChange.test.ts`; the project has no pre-existing test runner configuration.