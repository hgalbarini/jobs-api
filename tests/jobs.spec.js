// tests/jobs.spec.js
const { test, expect } = require('@playwright/test');

test.describe('Pruebas E2E de Jobs Management', () => {

  test.beforeEach(async ({ page }) => {
    // Abrir la aplicación local de Spring Boot
    await page.goto('http://localhost:8082/');
  });

  test('Debe cargar el título principal de la aplicación', async ({ page }) => {
    await expect(page.getByTestId('page-title')).toContainText('Ofertas de Empleo');
  });

  test('Debe crear una nueva oferta de empleo exitosamente', async ({ page }) => {
    const jobTitle = `QA Automation ${Date.now()}`;

    // Llenar el formulario usando los data-testid que creamos en el index.html
    await page.getByTestId('job-title-input').fill(jobTitle);
    await page.getByTestId('job-type-select').selectOption('FULL_TIME');
    await page.getByTestId('job-desc-input').fill('Prueba E2E automatizada con Playwright');
    await page.getByTestId('job-link-input').fill('https://example.com/job');
    await page.getByTestId('job-date-input').fill('2026-08-15T09:00');

    // Clic en el botón Guardar
    await page.getByTestId('create-job-btn').click();

    // Validar que la nueva tarjeta aparezca en el DOM
    const jobCard = page.getByTestId('job-card').filter({ hasText: jobTitle });
    await expect(jobCard).toBeVisible();
  });

});