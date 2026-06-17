import { createRequire } from 'node:module';

const require = createRequire('file:///C:/Users/LoanH/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/.pnpm/playwright-core@1.60.0/node_modules/playwright-core/package.json');
const { chromium } = require('playwright-core');

const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto('http://127.0.0.1:5174', { waitUntil: 'networkidle' });
await page.evaluate(() => localStorage.removeItem('sportlink-poc-state'));
await page.reload({ waitUntil: 'networkidle' });
await page.getByText('Explorer').click();
await page.getByRole('button', { name: 'Recherche' }).click();
await page.locator('.mini-segmented button').nth(1).click();
await page.getByRole('button', { name: 'Padel' }).click();
console.log(await page.locator('body').innerText());
await browser.close();
