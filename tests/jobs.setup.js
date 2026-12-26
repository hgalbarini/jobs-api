const { test: setup, expect } = require('@playwright/test');

setup('Verificar que la API y la BD estén listas', async ({ page }) => {
  // 1. Abrimos la app para confirmar que Spring Boot responde
  await page.goto('http://localhost:8082/');
  await expect(page.getByTestId('page-title')).toContainText('Ofertas de Empleo');

  // (Si tuvieras login, aquí llenarías usuario/contraseña y guardarías la sesión con:
  // await page.context().storageState({ path: 'playwright/.auth/user.json' }); )
});