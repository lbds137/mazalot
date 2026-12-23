// Browser tests for the built page (dist/Natal_Orrery.html) at four screen sizes, and one test without Devanagari and Arabic fonts. Run from the repository root: pnpm test:browser
import { defineConfig } from '@playwright/test';
import { fileURLToPath } from 'node:url';
const size = (width, height, phone) => ({ viewport: { width, height }, isMobile: phone, hasTouch: phone, colorScheme: 'dark' });
export default defineConfig({
  testDir: '.', testMatch: '*.spec.mjs', outputDir: '../../node_modules/.cache/orrery-browser', timeout: 60000, fullyParallel: true, forbidOnly: !!process.env.CI,
  reporter: 'list', use: { browserName: 'chromium', trace: 'off' },
  projects: [
    { name: 'small phone', use: size(360, 740, true) },
    { name: 'phone', use: size(390, 844, true) },
    { name: 'tablet', use: size(820, 1180, false) },
    { name: 'desktop', use: size(1440, 900, false) },
    // Linux only: the ring labels in a browser that has no Devanagari or Arabic font draw boxes, which are wider than the letters
    { name: 'Latin fonts only', grep: /the mansion rings show what fits/, use: { ...size(1440, 900, false), launchOptions: { env: { ...process.env, FONTCONFIG_FILE: fileURLToPath(new URL('./latin-fonts.conf', import.meta.url)) } } } }
  ]
});
