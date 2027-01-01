const { test, expect } = require('@playwright/test');

const BASE_URL = process.env.BASE_URL || 'http://localhost:8082';

test.describe('API health check', () => {
  test('actuator health responds 200 and UP', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/actuator/health`);

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.status).toBe('UP');
  });

  test('jobs endpoint responds without server error', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/api/jobs`);

    expect(response.status()).toBeLessThan(500);
  });
});