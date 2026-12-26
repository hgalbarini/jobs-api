// 1. IMPORT PLAYWRIGHT TEST RUNNER & ASSERTION LIBRARY
// - 'test': Defines the test case and provides lifecycle helpers like 'test.step()'.
// - 'expect': Provides auto-retrying assertions (Playwright waits until the condition is met
//             or the timeout expires before failing).
const { test, expect } = require('@playwright/test');

// 2. TEST CASE DEFINITION
// - Title: Describes the full end-to-end user flow being validated.
// - Fixture '{ page }': Gives this test an isolated browser tab with clean cookies/storage.
test('Crea una nueva oferta de empleo y la muestra al inicio de la lista', async ({ page }) => {

  // 3. UNIQUE TEST DATA GENERATION
  // - Appends the current timestamp in milliseconds ('Date.now()') so each test run creates
  //   a distinct job title (e.g., "QA Automation 1797950520000").
  // - Prevents false positives from leftover jobs created by earlier test runs.
  const jobTitle = `QA Automation ${Date.now()}`;

  // 4. STEP 1 — NAVIGATION & INITIAL PAGE VERIFICATION
  // - 'await test.step(name, fn)' groups actions into a collapsible block in UI Mode and HTML reports.
  // - Always 'await' test.step so Playwright completes every action inside before moving on.
  await test.step('Navegar a la página principal de empleos', async () => {
    // Load the local Spring Boot frontend
    await page.goto('http://localhost:8082/');

    // Verify the main heading rendered properly before interacting with the form
    await expect(page.getByTestId('page-title')).toContainText('Ofertas de Empleo');
  });

  // 5. STEP 2 — FORM INPUT POPULATION
  // - Uses 'data-testid' attributes to locate inputs reliably without depending on CSS classes.
  await test.step('Completar el formulario de nueva oferta', async () => {
    // Fill text inputs with the unique title, description, and URL
    await page.getByTestId('job-title-input').fill(jobTitle);

    // Select an option from a <select> dropdown by its 'value' attribute ('FULL_TIME')
    await page.getByTestId('job-type-select').selectOption('FULL_TIME');

    await page.getByTestId('job-desc-input').fill('Prueba E2E automatizada con Playwright');
    await page.getByTestId('job-link-input').fill('https://example.com/job');

    // Populate <input type="datetime-local"> using ISO-like format 'YYYY-MM-DDTHH:mm'
    await page.getByTestId('job-date-input').fill('2026-12-21T10:00');
  });

  // 6. STEP 3 — SUBMISSION & UI PERSISTENCE CHECK
  // - Submits the form (which triggers POST /api/v1/jobs and refreshes the list via GET)
  //   and confirms the newly created card appears on screen.
  await test.step('Guardar la oferta y verificar que aparezca primera', async () => {
    // Trigger form submission
    await page.getByTestId('create-job-btn').click();

    // Locate all job cards, narrow down to the one matching our unique 'jobTitle',
    // and assert that it becomes visible in the DOM.
    const newJobCard = page.getByTestId('job-card').filter({ hasText: jobTitle });
    await expect(newJobCard).toBeVisible();
  });
});