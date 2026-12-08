# e2e-agent-sim

Letters platform (api, admin, portal, crm on `*.localhost`) with a Playwright e2e suite in `e2e/`, and the CI pipeline that keeps that suite healthy (arm: baseline). Agent instructions: [AGENTS.md](AGENTS.md). Scenarios: [SCENARIOS.md](SCENARIOS.md).

| Topic | How it works |
|---|---|
| Run locally | `bun install`, `cd e2e && npx playwright install chromium`, `PORT_OFFSET=<n> bun run start` (TEST_MODE=1), `PORT_OFFSET=<n> bun run e2e`. Logins: admin `admin@example.test`/`admin-pass-1`, portal `alice@`/`alice-pass-1`, `bob@`/`bob-pass-1`, crm `crm.user@example.test`/`crm-pass-1` |
| baseline | AGENTS.md: keep e2e tests updated. CI: full suite on every PR. Cost: ~2-3 CI min per PR, $0 AI |
| Error guard | `e2e/fixtures.ts`: every test fails on a visible `role=alert`/`alertdialog`, a native dialog or an uncaught page error, unless the spec declares it in `test.use({ expectedErrors: [...] })`. Applies to contexts the test opens too |
| Main | `e2e-main.yml`: full suite with coverage on every push to `main`, nightly, and on demand (`repeat` input for flake measurement). A red run there is a main-branch red incident |
| Playwright agents | `.claude/agents/playwright-test-{planner,generator,healer}.md` with the test MCP server in `.mcp.json`. The healer is told never to weaken tests |
