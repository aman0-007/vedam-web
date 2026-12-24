const { defineConfig } = require('@playwright/test');

const url = 'http://localhost:4173/vedam-web/';

// Opens the site in Chrome, on a phone and on a desktop.
// Set CHROME_PATH to use a browser that is not installed in the usual place.
module.exports = defineConfig({
    testDir: 'tests',
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    reporter: process.env.CI ? [['list'], ['github']] : 'list',
    use: {
        baseURL: url,
        serviceWorkers: 'block', // Only the offline test turns it on
        ...(process.env.CHROME_PATH ? { launchOptions: { executablePath: process.env.CHROME_PATH } } : { channel: 'chrome' })
    },
    webServer: { command: 'node tests/server.mjs', url, reuseExistingServer: !process.env.CI },
    projects: [
        { name: 'phone', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
        { name: 'desktop', use: { viewport: { width: 1366, height: 768 } } }
    ]
});
