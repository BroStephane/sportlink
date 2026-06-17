import { createRequire } from 'node:module';

const require = createRequire('file:///C:/Users/LoanH/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/.pnpm/playwright-core@1.60.0/node_modules/playwright-core/package.json');
const { chromium } = require('playwright-core');

const viewports = [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 900 },
  { name: 'desktop', width: 1280, height: 900 },
];

const browser = await chromium.launch({
  headless: true,
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
});
const results = [];

for (const viewport of viewports) {
  const page = await browser.newPage({ viewport });
  await page.goto('http://127.0.0.1:5174', { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.removeItem('sportlink-poc-state'));
  await page.reload({ waitUntil: 'networkidle' });
  const title = await page.locator('h1').first().innerText();
  const navCount = await page.locator('.bottom-nav__item').count();
  const frame = await page.locator('.phone-frame').boundingBox();
  results.push({ viewport: viewport.name, title, navCount, frameWidth: Math.round(frame?.width ?? 0) });
  await page.close();
}

const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto('http://127.0.0.1:5174', { waitUntil: 'networkidle' });
await page.evaluate(() => localStorage.removeItem('sportlink-poc-state'));
await page.reload({ waitUntil: 'networkidle' });
await page.getByText('Explorer').click();
await page.getByRole('button', { name: 'Recherche' }).click();
await page.getByPlaceholder('Rechercher des joueurs...').fill('David');
const searchVisible = await page.getByText('David Kim').isVisible();
await page.locator('.mini-segmented button').nth(1).click();
await page.getByPlaceholder('Rechercher des equipes...').fill('');
await page.getByRole('button', { name: 'Padel' }).click();
const teamFilterVisible = await page.getByText('North Padel Club').isVisible();
await page.locator('.team-search-result button').first().click();
await page.getByRole('button', { name: 'Proposer un match' }).click();
await page.waitForTimeout(1300);
const teamChallengeSent = await page.getByText('Demande envoyee a North Padel Club').isVisible();
await page.getByText('Sessions').click();
await page.getByRole('button', { name: /Invits/ }).click();
await page.getByRole('button', { name: 'Accepter' }).first().click();
await page.waitForTimeout(1300);
const toastVisible = await page.getByText('Invitation acceptee et session ajoutee').isVisible();
await page.getByRole('button', { name: 'Equipes' }).click();
const teamVisible = await page.getByText('Central Aces').isVisible();
const roleLockVisible = await page.getByText('Seul le capitaine ou le coach peut accepter ce match.').isVisible();
await page.getByRole('button', { name: 'Accepter' }).first().click();
await page.waitForTimeout(1300);
const teamMatchAccepted = await page.getByText('Match accepte pour Central Aces').isVisible();
await page.getByText('Chat').click();
await page.getByText('Sarah Johnson').click();
await page.getByPlaceholder('Ecrire un message...').fill('Top, a demain !');
await page.getByRole('button', { name: 'Envoyer' }).click();
await page.waitForTimeout(1300);
const messageSent = await page.getByText('Top, a demain !').isVisible();
await page.getByLabel('Retour').click();
await page.getByText('Profil').click();
await page.getByText('Tennis').first().click();
await page.locator('select').first().selectOption('Padel');
await page.locator('select').nth(1).selectOption('Avance');
await page.getByRole('button', { name: 'Enregistrer' }).click();
await page.waitForTimeout(1300);
const profileSportEdited = await page.getByText('Sport modifie dans le profil').isVisible();
await browser.close();

console.log(JSON.stringify({ results, interactions: { searchVisible, teamFilterVisible, teamChallengeSent, toastVisible, teamVisible, roleLockVisible, teamMatchAccepted, messageSent, profileSportEdited } }, null, 2));
