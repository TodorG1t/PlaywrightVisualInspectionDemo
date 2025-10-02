import { defineConfig, devices } from '@playwright/test';

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 0 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : 1,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: process.env.CI ? [
    ['html', { open: 'never' }]
  ] : [
    // Local development reporters
    ['html', { open: 'never' }]
  ],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    // baseURL: 'http://localhost:3000',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',

    /* Global screenshot settings to handle scrollbar issues */
    viewport: { width: 1920, height: 1080 },
    
    /* Additional context options to ensure consistent rendering */
    extraHTTPHeaders: {
      // Ensure consistent rendering
    },
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'Google Chrome',
      use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    },
  ],

  expect: {
    // Maximum time expect() should wait for the condition to be met.
    timeout: 10000,

    toHaveScreenshot: {
      pathTemplate: '{testDir}/snapshots/{testFilePath}/{arg}{ext}',

      // An acceptable amount of pixels that could be different, unset by default.
      // 1000 pixels = 0.048% of total pixels in 1920x1080 (2,073,600 total pixels)
      // Examples of what 1000 pixels looks like:
      // - A 32x32 square (1024 pixels) 
      // - A thin line: 1000px long × 1px wide
      // - A medium rectangle: 40px × 25px (1000 pixels)
      // - About 10 small UI elements (buttons, icons)
      // - Minor scrollbar differences, small text changes
      maxDiffPixels: 2000, 
      
      // Global screenshot settings to handle scrollbar inconsistencies
      animations: 'disabled', // Disable animations that might affect scrollbars
      scale: 'css', // Use CSS scale for consistent rendering
      
      // Threshold: Acceptable difference per pixel (0.0 = identical, 1.0 = completely different)
      // 0.2 = 20% difference per pixel is acceptable
      // This is VERY lenient - allows significant color/brightness differences
      // Examples of what threshold: 0.2 allows:
      // - Light gray (#CCCCCC) vs Medium gray (#999999) ✅ PASS
      // - White (#FFFFFF) vs Light yellow (#FFFFCC) ✅ PASS  
      // - Blue (#0066CC) vs Purple (#6600CC) ✅ PASS
      // - Only fails if colors are drastically different (e.g., white vs black)
      threshold: 0.2,
      
      // Add global clip to exclude scrollbar areas if needed
      // clip: { x: 0, y: 0, width: 1900, height: 1080 }
    },

    toMatchAriaSnapshot: {
      pathTemplate: '{testDir}/snapshots/{testFilePath}/{arg}{ext}',
    },

    toMatchSnapshot: {
      // An acceptable ratio of pixels that are different to the
      // total amount of pixels, between 0 and 1.
      maxDiffPixelRatio: 0.2,
    },
  },
});
