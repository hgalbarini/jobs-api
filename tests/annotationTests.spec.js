// 1. IMPORT TEST UTILITIES
// 'test': The core function used to define and execute test blocks.
// 'expect': The assertion library used to verify outcomes (not used yet in this snippet,
//           but standard for checking elements/text at the end of a test).
const { test, expect } = require('@playwright/test');

// 2. DEFINE THE TEST CASE
// - First argument ('create job post'): The human-readable name shown in reports and UI mode.
// - Second argument (async ({ page, browserName }) => ...): The test body. Playwright injects
//   "fixtures" into this callback:
//     * 'page': Represents a single browser tab used to navigate, click, and type.
//     * 'browserName': A built-in string ('chromium', 'firefox', or 'webkit') identifying
//                      which browser engine is currently running this test.
test('create job post', async ({ page, browserName }) => {

  // 3. CONDITIONAL SKIP ANNOTATION
  // Syntax: test.skip(condition, reason)
  // - If 'condition' evaluates to true, Playwright immediately aborts the rest of this test
  //   and marks it as "Skipped" (yellow) instead of "Failed" (red).
  // - Useful when a specific browser engine has known quirks (e.g., <input type="datetime-local">
  //   in WebKit/Safari) that you don't want blocking your Chromium/Firefox runs.
  test.skip(browserName === 'webkit', 'Date input behaves differently on WebKit');

  // 4. TIMEOUT MODIFIER ANNOTATION
  // Syntax: test.slow()
  // - Multiplies the default test timeout by 3x (e.g., from 30 seconds to 90 seconds).
  // - Use this when a specific test triggers heavy backend work (like seeding 1,000 rows
  //   or cold-starting a Spring Boot container) so it doesn't fail prematurely.
  test.slow();

  // 5. NAVIGATION ACTION
  // - 'await' pauses execution until the browser finishes loading the page (fires the 'load' event).
  // - Directs the tab to your local Spring Boot static frontend.
  await page.goto('http://localhost:8082/');
});




// 1. TEST DECLARATION & METADATA OPTIONS OBJECT
// Unlike the previous example (which took 2 arguments: name and callback),
// Playwright v1.42+ supports a 3-argument signature:
//   test(title, detailsObject, callback)
// - Argument 1: The test title displayed in UI mode and HTML reports.
// - Argument 2: A configuration/metadata object applied BEFORE the test runs.
test('Debe crear una nueva oferta de empleo exitosamente', {

    // 2. STATIC ANNOTATIONS ARRAY
    // Attaches structured key-value metadata directly to this test case.
    // Each object requires two string properties:
    //   * 'type': The label/badge category shown in reports (e.g., 'issue', 'category', 'owner').
    //   * 'description': The value or context. If Playwright detects a valid URL (like the
    //                    GitHub link below), it automatically renders it as a clickable link
    //                    in the HTML report and UI Mode "Metadata" tab.
    annotation: [
      { type: 'issue', description: 'https://github.com/your-org/repo/issues/42' },
      { type: 'category', description: 'CRUD - Create' },
    ],
  
  // 3. ASYNC TEST CALLBACK & FIXTURE INJECTION
  // - Argument 3: The actual test function receiving the '{ page }' fixture.
  // - Notice 'browserName' is omitted here because these annotations are static (declarative)
  //   rather than conditional at runtime.
  }, async ({ page }) => {
  
    // 4. NAVIGATION STEP
    // Opens the local Spring Boot frontend before executing the form-creation steps.
    await page.goto('http://localhost:8082/');
  
    // ... test steps
  });


  test('Debe cargar el título principal', async ({ page }) => {
    test.info().annotations.push({
      type: 'owner',
      description: 'Hugo',
    });
  
    await page.goto('http://localhost:8082/');
    await expect(page.getByTestId('page-title')).toContainText('Ofertas de Empleo');
  });



//////////\\


test.describe('Pruebas E2E de Jobs Management', {
  annotation: { type: 'feature', description: 'Jobs API & Frontend' },
}, () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:8082/');
  });

  test('Test 1: Carga la página principal y muestra el título y la lista de empleos', {
    annotation: [
      { type: 'category', description: 'Smoke / UI Render' },
    ],
  }, async ({ page }) => {
    await expect(page.getByTestId('page-title')).toContainText('Ofertas de Empleo');
    await expect(page.getByTestId('job-card').first()).toBeVisible();
  });

  test('Test 2: Crea una nueva oferta de empleo y la muestra al inicio de la lista', {
    annotation: [
      { type: 'category', description: 'CRUD - Create' },
      { type: 'requirement', description: 'Backend must sort jobs by ID DESC' },
    ],
  }, async ({ page }) => {
    const jobTitle = `QA Automation ${Date.now()}`;

    await page.getByTestId('job-title-input').fill(jobTitle);
    await page.getByTestId('job-type-select').selectOption('FULL_TIME');
    await page.getByTestId('job-desc-input').fill('Prueba E2E automatizada con Playwright');
    await page.getByTestId('job-link-input').fill('https://example.com/job');
    await page.getByTestId('job-date-input').fill('2026-12-21T10:00');

    await page.getByTestId('create-job-btn').click();

    const newJobCard = page.getByTestId('job-card').filter({ hasText: jobTitle });
    await expect(newJobCard).toBeVisible();
  });

});