// @ts-check
// 1. IMPORTACIÓN DE UTILIDADES DE CONFIGURACIÓN
// - 'defineConfig': Función helper que provee autocompletado y validación de tipos para Playwright.
// - 'devices': Diccionario con perfiles preconfigurados de navegadores, resoluciones y User-Agents
//              (ej. 'Desktop Chrome', 'Desktop Firefox', 'Desktop Safari').
import { defineConfig, devices } from '@playwright/test';

// 2. CONFIGURACIÓN PRINCIPAL DEL TEST RUNNER
export default defineConfig({
  // Carpeta raíz donde Playwright buscará archivos *.spec.js y *.setup.js
  testDir: './tests',

  // Ejecuta todos los tests dentro de un mismo archivo en paralelo entre sí
  fullyParallel: true,

  // En entornos CI (GitHub Actions, Jenkins), falla el build si dejaste un 'test.only' olvidado
  forbidOnly: !!process.env.CI,

  // Reintenta tests fallidos hasta 2 veces en CI; localmente (0) falla al primer intento para depurar rápido
  retries: process.env.CI ? 2 : 0,

  // Limita a 1 worker en CI para evitar saturar CPU/RAM; localmente usa todos los núcleos disponibles
  workers: process.env.CI ? 1 : undefined,

  // Genera el reporte interactivo HTML al finalizar (se abre con 'npx playwright show-report')
  reporter: 'html',

  // 3. OPCIONES COMPARTIDAS POR TODOS LOS PROYECTOS
  use: {
    // URL base de tu aplicación Spring Boot en Docker.
    // Permite escribir await page.goto('/') en lugar de repetir 'http://localhost:8082/' en cada test.
    baseURL: 'http://localhost:8082',

    // Graba un Trace completo (capturas, red, consola, DOM) únicamente cuando un test falla y se reintenta
    trace: 'on-first-retry',
  },

  // 4. DEFINICIÓN DE PROYECTOS Y CADENA DE DEPENDENCIAS
  projects: [
    // FASE A: PROYECTO DE PREPARACIÓN (SETUP)
    // - Se ejecuta PRIMERO y UNA SOLA VEZ antes que cualquier navegador.
    // - 'testMatch': Filtra y ejecuta únicamente archivos que terminen en '.setup.js' (ej. 'jobs.setup.js').
    {
      name: 'setup',
      testMatch: /.*\.setup\.js/,
    },

    // FASE B: PROYECTOS DE NAVEGADOR (DEPENDIENTES)
    // - 'dependencies: ["setup"]': Bloquea el arranque de Chromium, Firefox y WebKit hasta que
    //   el proyecto 'setup' termine completamente en verde.
    // - Si el 'setup' falla (por ejemplo, Spring Boot está apagado), estos 3 proyectos se omiten
    //   automáticamente sin perder tiempo ejecutando pruebas destinadas a fallar.
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
    },

    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
      dependencies: ['setup'],
    },

    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
      dependencies: ['setup'],
    },
  ],
});