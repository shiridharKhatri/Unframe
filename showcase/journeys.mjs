import { domChecks } from '../packages/quality-engine/src/dom-checks.js';

// What a visitor does on the showcase. Run by scripts/test-sites.mjs.
export default ({ need, until, text, scrollToNode }) => ({
  showcase: {
    async 'the page changes clothes and keeps the seed in its address'(page) {
      const look = () => page.evaluate(() => [getComputedStyle(document.documentElement).backgroundColor, getComputedStyle(document.querySelector('.say')).fontFamily].join());
      const before = await look();
      await page.getByRole('button', { name: 'Next seed' }).click();
      await until(async () => (await look()) !== before, 'colours and type stay the same');
      need(page.url().includes('seed=5'), `address is ${page.url()}`);
      const second = await look();
      await page.reload();
      await until(async () => (await look()) === second, 'the same address shows another design');
      const field = page.getByLabel('Seed', { exact: true });
      await field.fill('4');
      await field.press('Enter');
      await until(async () => (await look()) === before, 'seed 4 does not come back');
    },
    async 'text stays readable in thirty different designs'(page) {
      const bad = [];
      for (let seed = 1; seed <= 30; seed++) {
        const field = page.getByLabel('Seed', { exact: true });
        await field.fill(String(seed));
        await field.press('Enter');
        await until(async () => page.url().includes(`seed=${seed}`), `seed ${seed} is not taken`);
        await page.waitForTimeout(40);
        const { findings } = await page.evaluate(domChecks);
        if (findings['dom:contrast']) bad.push(`${seed}: ${findings['dom:contrast'][0]}`);
      }
      need(!bad.length, bad.join(' | '));
    },
    async 'five designs change with the brief and the button'(page) {
      const names = () => page.locator('.wall .sheet').evaluateAll((l) => l.map((n) => n.getAttribute('aria-label')));
      const first = await names();
      need(new Set(first).size === 5, 'designs repeat');
      await page.getByRole('button', { name: 'A bakery' }).click();
      need((await text(page, '.brief')).includes('bakery'), 'the brief does not change');
      const second = await names();
      await page.getByRole('button', { name: 'Five more' }).click();
      const third = await names();
      need(second.join() !== first.join() && third.join() !== second.join(), 'designs do not change');
    },
    async 'every effect in the playground runs and cleans up'(page) {
      await scrollToNode(page, '.stage');
      const buttons = page.locator('.effects button');
      for (let i = 0; i < (await buttons.count()); i++) {
        await buttons.nth(i).click();
        await page.waitForTimeout(120);
      }
      need((await page.locator('.stage').count()) === 1, 'stages pile up');
      await page.getByLabel('Personality').selectOption('brutalist');
      need((await text(page, '.playground .copy code')).includes('reorderList'), 'code does not follow the effect');
      await page.getByRole('button', { name: 'Honest button' }).click();
      await page.getByRole('button', { name: 'Print the menu' }).click();
      await until(async () => (await text(page, '.stage-button')).includes('Printed'), 'the button never reports');
    },
    async 'commands are put together and really copied'(page, context) {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      await page.locator('.skills label', { has: page.locator('input[value="audit"]') }).click();
      need(await page.locator('.skills input[value="audit"]').isChecked(), 'the skill is not chosen');
      await page.getByLabel('In your words').fill('Our booking page');
      await page.getByLabel('Your agent').selectOption('codex');
      await page.getByLabel('--minimal').check();
      const request = page.locator('.compose .copy').nth(1);
      const wanted = '$audit Our booking page --cinematic --minimal';
      need((await request.locator('code').innerText()) === wanted, `request is ${await request.locator('code').innerText()}`);
      await request.getByRole('button').click();
      await until(async () => (await page.evaluate(() => navigator.clipboard.readText())) === wanted, 'clipboard holds something else');
      need((await text(page, '.compose .copy code')) === 'npx skills add shiridharKhatri/Unframe --agent codex', 'install command is wrong');
    },
    async 'the layers come apart and the seam moves'(page) {
      await scrollToNode(page, '#apart');
      await page.locator('#apart').fill('100');
      await until(() => page.evaluate(() => new Set([...document.querySelectorAll('.plane')].map((n) => getComputedStyle(n).transform)).size === 5), 'the layers stay together');
      await page.getByLabel('Move between the template').fill('80');
      need(await page.evaluate(() => getComputedStyle(document.querySelector('.seam')).getPropertyValue('--seam') === '80%'), 'seam does not move');
    },
    async 'the manual opens the repository documents'(page) {
      await page.locator('.manual nav a', { hasText: 'Troubleshooting' }).click();
      await until(async () => (await text(page, '.manual article h2')) === 'Troubleshooting', 'page does not open');
      need(page.url().endsWith('#manual-troubleshooting'), 'no address for the page');
      await page.locator('.manual article a[href="#manual-installation"]').first().click();
      await until(async () => (await text(page, '.manual article h2')) === 'Install', 'links between documents fail');
    },
    async 'the examples open from the page'(page) {
      const links = [...new Set(await page.locator('a[href*="examples/"]').evaluateAll((l) => l.map((a) => a.href)))];
      need(links.length === 8, `${links.length} pages instead of three examples, three trekking sites and the pair`);
      for (const link of links) {
        await page.goto(link);
        await until(async () => (await page.locator('h1').count()) > 0, `${link} is empty`);
      }
    },
  },
});
