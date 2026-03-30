# Playwright + MCP Demo (GreenKart)

Author: Ghada Trabelsi

This repository demonstrates an end-to-end testing workflow for the GreenKart demo app using:

- Playwright Test for browser automation
- MCP-enabled Copilot tooling for planning, generating, and healing tests
- Agent-assisted test authoring

Target app used in this project:

- https://rahulshettyacademy.com/seleniumPractise/#/

## What Is In This Project

- A generated seed test file used as a setup anchor for MCP planning/generation
- A full checkout flow Playwright test based on the test plan in `specs/checkout-flow.md`
- Standard Playwright config for multi-browser execution

## Project Structure

- `playwright.config.ts`: Playwright test configuration (projects, retries, reporter)
- `specs/checkout-flow.md`: Functional test plan used as source of truth
- `tests/seed.spec.ts`: Generated seed file used by MCP planning/generation flows
- `tests/greenkart-order.spec.ts`: Main end-to-end checkout script
- `tests/example.spec.ts`: Default Playwright sample test

## MCP Workflow Used In This Project

This project follows an MCP-assisted workflow:

1. Explore the application state in a real browser session.
2. Capture and validate the target user journey.
3. Save a Markdown test plan (`specs/checkout-flow.md`).
4. Generate Playwright tests from the plan.
5. Run tests and heal failing locators/assertions when needed.

## Three Agents Used

### 1) `playwright-test-planner`

Purpose:

- Builds a structured test plan from a user journey
- Outputs suites, scenarios, and expected results

Used for:

- Producing `specs/checkout-flow.md`

### 2) `playwright-test-generator`

Purpose:

- Converts a validated plan into executable Playwright tests
- Produces robust test steps with assertions

Used for:

- Building `tests/greenkart-order.spec.ts`

### 3) `playwright-test-healer`

Purpose:

- Diagnoses and fixes failing tests
- Updates brittle selectors/assertions after UI mismatch

Used for:

- Stabilizing failures (for example, strict-mode locator conflicts)

## Seed File (Generated)

File:

- `tests/seed.spec.ts`

Current content:

- A minimal generated test scaffold inside `test.describe('Test group', ...)`
- A placeholder `seed` test with `// generate code here.`

Why it exists:

- Acts as a stable seed entry point for MCP planner/generator flows
- Lets planning tools attach to a known test context without changing product tests

You can keep it minimal or evolve it into reusable setup if your workflow needs shared bootstrap logic.

## How To Run

Install dependencies:

```bash
npm install
```

Run all tests:

```bash
npx playwright test
```

Run only the GreenKart flow:

```bash
npx playwright test tests/greenkart-order.spec.ts --project=chromium
```

Run with headed browser:

```bash
npx playwright test tests/greenkart-order.spec.ts --headed --project=chromium
```

Open HTML report:

```bash
npx playwright show-report
```

## Notes

- Current `package.json` has no custom scripts; commands are run directly with `npx playwright ...`.
- The project is configured for `chromium`, `firefox`, and `webkit` in `playwright.config.ts`.
