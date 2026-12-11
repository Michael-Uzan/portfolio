import { defineConfig, devices } from '@playwright/test';
import baseConfig from './playwright.config.ts';

/** Real phone viewports (browser bars included), all on Chromium so no WebKit install is needed. */
const PHONES = [
  { name: 'Galaxy S8', use: devices['Galaxy S8'] },
  { name: 'iPhone SE (3rd gen)', use: devices['iPhone SE (3rd gen)'] },
  { name: 'iPhone 15', use: devices['iPhone 15'] },
  { name: 'iPhone 15 Pro Max', use: devices['iPhone 15 Pro Max'] },
  // Not in Playwright's list; Chrome DevTools size. Narrowest and tallest of the five.
  {
    name: 'Galaxy Z Fold 5',
    use: { ...devices['Galaxy S8'], viewport: { width: 344, height: 882 } },
  },
];

export default defineConfig({
  ...baseConfig,
  testMatch: [
    'mobile-about.spec.ts',
    'mobile-choosePill.spec.ts',
    'mobile-fit.spec.ts',
    'mobile-projects.spec.ts',
    'mobile-projectPage.spec.ts',
    'mobile-footer.spec.ts',
    'mobile-tapHint.spec.ts',
    'mobile-terminal.spec.ts',
  ],
  testIgnore: [],
  reporter: 'list',
  projects: PHONES.map(({ name, use }) => ({
    name,
    use: { ...use, defaultBrowserType: 'chromium' },
  })),
});
