import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('http://localhost:8082/index.html');
  await page.getByTestId('job-title-input').click();
  await page.getByTestId('job-title-input').fill('Mi segundo test con PW');
  await page.getByTestId('job-type-select').selectOption('PART_TIME');
  await page.getByTestId('job-desc-input').click();
  await page.getByTestId('job-desc-input').fill('Usando aserciones');
  await page.getByTestId('job-link-input').click();
  await page.getByTestId('job-link-input').fill('http://localhost:8082/index.html');
  await page.getByTestId('job-date-input').click();
  await page.getByTestId('job-date-input').press('ArrowRight');
  await page.getByTestId('job-date-input').press('ArrowRight');
  await page.getByTestId('job-date-input').fill('1995-05-09T12:12');
  await page.getByTestId('create-job-btn').click();
  await expect(page.getByTestId('jobs-list')).toContainText('Mi segundo test con PW Usando aserciones PART_TIME Eliminar');
});