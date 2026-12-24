# TeamFlow – Code0 VS Code Extension Usage Report

## Extension Verification
- **Extension ID**: `frigga.code0`
- **Installation Status**: Verified installed in VS Code via `code --list-extensions`.
- **Screenshots Directory**: `docs/screenshots/code0/`

> **Transparency Note**: In accordance with assessment integrity rules, no Code0 prompts, responses, or screenshots have been fabricated. Complete each activity below inside VS Code using the **Code0** extension, paste the actual prompt/response and independent verification notes, and save genuine screenshots in `docs/screenshots/code0/`.

---

## Activity 1: Application Architecture Understanding
- **Development Objective**: Review the backend layered architecture (`routes -> controllers -> services -> models`) and API organization.
- **Actual Code0 Prompt Used**: *(Run in Code0 VS Code panel and paste exact prompt here)*
- **Code0 Response / Assistance Received**: *(Paste summary of Code0's response)*
- **Files Affected**: `server/src/app.js`, `server/src/routes/*`, `server/src/controllers/*`, `server/src/services/*`
- **Independent Verification**: *(Confirm source code matches the explanation)*
- **Testing Performed**: `npx jest --runInBand --forceExit`
- **Final Outcome**: *(Pending your Code0 interaction)*
- **Screenshot Reference**: `docs/screenshots/code0/activity-1-architecture.png`

---

## Activity 2: React Component Development
- **Development Objective**: Review or enhance reusable task cards (`TaskCard.jsx`) and dashboard components (`TaskCharts.jsx`, `StatCard.jsx`).
- **Actual Code0 Prompt Used**: *(Run in Code0 VS Code panel and paste exact prompt here)*
- **Code0 Response / Assistance Received**: *(Paste summary of Code0's response)*
- **Files Affected**: `client/src/components/tasks/TaskCard.jsx`, `client/src/components/dashboard/TaskCharts.jsx`
- **Independent Verification**: *(Verify props, rendering, responsiveness, and interactions)*
- **Testing Performed**: `npm test` (Vitest)
- **Final Outcome**: *(Pending your Code0 interaction)*
- **Screenshot Reference**: `docs/screenshots/code0/activity-2-react-components.png`

---

## Activity 3: Backend API Development
- **Development Objective**: Review task management APIs, controller/service validation, and MongoDB integration (`taskService.js`, `taskValidator.js`).
- **Actual Code0 Prompt Used**: *(Run in Code0 VS Code panel and paste exact prompt here)*
- **Code0 Response / Assistance Received**: *(Paste summary of Code0's response)*
- **Files Affected**: `server/src/services/taskService.js`, `server/src/validators/taskValidator.js`
- **Independent Verification**: *(Test via Postman / Supertest and inspect MongoDB records)*
- **Testing Performed**: `server/tests/task.test.js`
- **Final Outcome**: *(Pending your Code0 interaction)*
- **Screenshot Reference**: `docs/screenshots/code0/activity-3-backend-api.png`

---

## Activity 4: Debugging
- **Development Objective**: Investigate an actual bug (e.g., task status scoping or validation edge case), understand root cause, and verify fix.
- **Actual Code0 Prompt Used**: *(Run in Code0 VS Code panel and paste exact prompt here)*
- **Code0 Response / Assistance Received**: *(Paste summary of Code0's response)*
- **Files Affected**: *(List files inspected/updated)*
- **Independent Verification**: *(Reproduce issue, review fix, run tests)*
- **Testing Performed**: *(List tests executed)*
- **Final Outcome**: *(Pending your Code0 interaction)*
- **Screenshot Reference**: `docs/screenshots/code0/activity-4-debugging.png`

---

## Activity 5: Testing and Refactoring
- **Development Objective**: Identify missing test cases or repetitive code and verify refactoring without breaking existing behavior.
- **Actual Code0 Prompt Used**: *(Run in Code0 VS Code panel and paste exact prompt here)*
- **Code0 Response / Assistance Received**: *(Paste summary of Code0's response)*
- **Files Affected**: *(List test/refactored files)*
- **Independent Verification**: *(Run full Jest & Vitest suites)*
- **Testing Performed**: `server` Jest + `client` Vitest
- **Final Outcome**: *(Pending your Code0 interaction)*
- **Screenshot Reference**: `docs/screenshots/code0/activity-5-testing-refactoring.png`
