# Playwright Data-Driven Test Suite — Asana Demo App

A clean, scalable Playwright test suite that drives all test scenarios from a
single JSON data file, eliminating code duplication and making it trivial to
add new cases.

---

## Project Structure

```
playwright-asana/
├── tests/
│   ├── asana.spec.ts      # Main test file — iterates over testData.json
│   └── testData.json      # Single source of truth for all test scenarios
├── utils/
│   ├── LoginPage.ts       # Page Object: login form interactions
│   └── ProjectPage.ts     # Page Object: project navigation & assertions
├── playwright.config.ts   # Playwright configuration
├── tsconfig.json          # TypeScript configuration
└── package.json
```

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Install Playwright browsers

```bash
npx playwright install chromium
# or install all browsers:
npx playwright install
```

### 3. Run all tests

```bash
npm test
```

### 4. Run tests in headed mode (watch the browser)

```bash
npm run test:headed
```

### 5. Open the HTML report after a test run

```bash
npm run test:report
```

---

## Test Cases

| ID    | Project            | Task                          | Column      | Tags                      |
|-------|--------------------|-------------------------------|-------------|---------------------------|
| TC-01 | Web Application    | Implement user authentication | To Do       | Feature, High Priority    |
| TC-02 | Web Application    | Fix navigation bug            | To Do       | Bug                       |
| TC-03 | Web Application    | Design system updates         | In Progress | Design                    |
| TC-04 | Mobile Application | Push notification system      | To Do       | Feature                   |
| TC-05 | Mobile Application | Offline mode                  | In Progress | Feature, High Priority    |
| TC-06 | Mobile Application | App icon design               | Done        | Design                    |

---

## Adding a New Test Case

Open `tests/testData.json` and append a new object to the `testCases` array:

```json
{
  "id": "TC-07",
  "description": "Verify 'New task' is in To Do with Feature tag",
  "project": "Web Application",
  "taskName": "New task",
  "expectedColumn": "To Do",
  "expectedTags": ["Feature"]
}
```

No code changes required — the test runner picks it up automatically.

---

## Design Decisions

### Data-Driven Architecture
All test scenarios live in `testData.json`. The spec file loops over them with
a `for...of`, generating one `test()` per entry. This means:
- Zero code duplication across scenarios.
- New cases require only a JSON edit.
- The data file can be driven by external tooling (CI variables, API, spreadsheet export).

### Page Object Model
`LoginPage` and `ProjectPage` isolate selector logic from test logic.  If the
app's HTML changes, only the POM needs updating — tests remain untouched.

### Resilient Selectors
Selectors use attribute-based and semantic patterns (`[class*="column"]`,
`[class*="tag"]`) rather than brittle XPaths or nth-child indices, so minor
CSS refactors don't break the suite.

---

## CI Integration (GitHub Actions example)

```yaml
name: Playwright Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npm test
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
```
