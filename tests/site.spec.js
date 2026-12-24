const { test, expect } = require('@playwright/test');
const { existsSync, readdirSync } = require('node:fs');
const { join } = require('node:path');
const { read, texts, filters } = require('./data.js');

const root = join(__dirname, '..');
const reader = '#text-modal:not(.hidden)';
const cardTitles = (page) => page.locator('.pdf-card').evaluateAll(cards => cards.map(card => card.dataset.title));
const card = (page, title) => page.locator(`.pdf-card[data-title="${title}"]`);

// Any script error fails the test that caused it
let errors;
test.beforeEach(async ({ page }) => {
    errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('./');
});
test.afterEach(() => expect(errors).toEqual([]));

test('every file in the text list exists and is saved for offline use', () => {
    const saved = [...read('sw.js').matchAll(/'\.\/([^']+)'/g)].map(match => match[1]);
    const used = texts.flatMap(text => [text.txtUrl, text.hiUrl, text.enUrl, text.bgSvg, text.iconSvg]).filter(Boolean)
        .concat(readdirSync(join(root, 'assets/shapes')).map(file => `assets/shapes/${file}`));
    const code = ['css', 'js'].flatMap(folder => readdirSync(join(root, folder)).map(file => `${folder}/${file}`));

    for (const file of [...used, ...saved]) expect(existsSync(join(root, file)), `${file} is missing`).toBe(true);
    for (const file of [...used, ...code]) expect(saved, `${file} is not listed in sw.js`).toContain(file);
    expect(new Set(texts.map(text => text.id)).size).toBe(texts.length);
});

test('every picture a stylesheet uses exists and is saved for offline', () => {
    const saved = read('sw.js');
    for (const sheet of readdirSync(join(root, 'css'))) {
        for (const [, file] of read(`css/${sheet}`).matchAll(/url\('\.\.\/([^']+)'\)/g)) {
            expect(existsSync(join(root, file)), `${file} is missing`).toBe(true);
            expect(saved, `${file} is not in sw.js`).toContain(`'./${file}'`);
        }
    }
});

test('every card has its own shape and its own colour', () => {
    const colours = read('css/variables.css');
    for (const text of texts) {
        expect(existsSync(join(root, `assets/shapes/${text.cardShape}.svg`)), `${text.cardShape}.svg is missing`).toBe(true);
        expect(colours, `${text.hoverColor} is not defined`).toContain(`${text.hoverColor.slice(4, -1)}:`);
    }
    expect(new Set(texts.map(text => text.cardShape)).size).toBe(texts.length);
    expect(new Set(texts.map(text => text.hoverColor)).size).toBe(texts.length);
});

test('the main page lists every text and nothing runs off the side', async ({ page }) => {
    expect(await cardTitles(page)).toEqual(texts.map(text => text.title));
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

for (const [category, { broadMatch, children }] of Object.entries(filters)) {
    test(`filter ${category} and its sub-filters`, async ({ page }) => {
        const matching = (values) => texts
            .filter(text => values.includes('All') || values.some(value => text.tags.includes(value) || text.title.includes(value)))
            .map(text => text.title);

        const button = page.locator(`#primary-filters [data-category="${category}"]`);
        await button.click();
        await expect(button).toHaveClass(/active/);
        expect(await cardTitles(page)).toEqual(matching(broadMatch));
        await expect(page.locator('.sub-btn')).toHaveCount(children.length);

        for (const { label, value } of children) {
            const sub = page.locator(`.sub-btn[data-value="${value}"]`);
            await sub.click();
            await expect(sub).toHaveClass(/active/);
            const shown = await cardTitles(page);
            expect(shown.length, `${category} > ${label} is empty`).toBeGreaterThan(0);
            expect(shown).toEqual(matching([value]));
        }
    });
}

test('every text can be reached through a category', () => {
    const values = Object.entries(filters).filter(([name]) => name !== 'ALL').flatMap(([, filter]) => filter.broadMatch);
    const unreachable = texts.filter(text => !values.some(value => text.tags.includes(value) || text.title.includes(value)));
    expect(unreachable.map(text => text.title)).toEqual([]);
});

test('search understands Hindi and different spellings', async ({ page }) => {
    await page.locator('#search-btn').click();
    const first = {
        'गणेश सूक्तं': 'Ganesha Suktam', 'हनुमान': 'Hanuman Chalisa', 'shri suktam': 'Sri Suktam', 'laxmi': 'Sri Suktam',
        'shiv tandav': 'Shiva Tandava Stotram', 'krishna': 'Bhaja Govindam', 'ram': 'Shri Rama Stotram',
        'saraswati': 'Shri Sharada Stotram', 'gayathri': 'Sarva Devatha Gayatri'
    };
    for (const [query, title] of Object.entries(first)) {
        await page.locator('#search-input').fill(query);
        expect((await cardTitles(page))[0], query).toBe(title);
    }
});

test('typing a search clears the filter, and an empty result can be cleared', async ({ page }) => {
    await page.locator('[data-category="UPANISHAD"]').click();
    await page.locator('#search-btn').click();
    await page.locator('#search-input').fill('hanuman');
    expect(await cardTitles(page)).toContain('Hanuman Chalisa');
    await page.locator('#search-input').fill('zzzz');
    await expect(page.locator('.empty-state')).toContainText('zzzz');
    await page.locator('.empty-state button').click();
    await expect(page.locator('.pdf-card')).toHaveCount(texts.length);
});

// Four groups, so they run side by side
for (let group = 0; group < 4; group++) {
    test(`every text and meaning opens (${group + 1} of 4)`, async ({ page }) => {
        test.setTimeout(90_000);
        const content = page.locator('#text-content');
        const close = async () => {
            await page.locator('#close-reader').click();
            await expect(page.locator('#text-modal')).toHaveClass(/hidden/);
            await expect(content).toBeEmpty();
        };

        for (const text of texts.filter((_, index) => index % 4 === group)) {
            await card(page, text.title).locator('.card-open').click();
            await expect(page.locator(reader)).toBeVisible();
            await expect(page.locator('#text-title')).toHaveText(text.title);
            await expect(content).toContainText(/[\u0900-\u097f]{3}/);
            await expect(page.locator('#lang-toggle')).toBeHidden();
            await close();

            if (!text.hiUrl) continue;
            await card(page, text.title).locator('.meaning-badge').click();
            await expect(content.locator('h2').first()).toContainText(/[\u0900-\u097f]{3}/);
            expect(await content.innerText(), `${text.title} (Hindi) shows raw * marks`).not.toContain('*');

            await page.locator('#lang-toggle').click();
            await expect(content.locator('h2').first()).toContainText(/[A-Za-z]{3}/);
            expect(await content.innerText(), `${text.title} (English) shows raw * marks`).not.toContain('*');
            await page.locator('#lang-toggle').click(); // The choice is remembered, so go back to Hindi
            await close();
        }
    });
}

test('font size is remembered, and Esc and Back close the reader', async ({ page }) => {
    await card(page, 'Sri Suktam').locator('.card-open').click();
    await page.locator('#font-increase').click();
    await expect(page.locator('#font-indicator')).toHaveText('117%');
    await page.keyboard.press('Escape');
    await expect(page.locator('#text-modal')).toHaveClass(/hidden/);

    await page.reload();
    await card(page, 'Medha Suktam').locator('.card-open').click();
    await expect(page.locator('#font-indicator')).toHaveText('117%');
    await page.goBack();
    await expect(page.locator('#text-modal')).toHaveClass(/hidden/);
    await expect(page.locator('.pdf-card')).toHaveCount(texts.length);
});

test('the theme button works and the choice is remembered', async ({ page }) => {
    await expect(page.locator('body')).toHaveClass('light-theme');
    await page.locator('#theme-toggle').click();
    await expect(page.locator('body')).toHaveClass('dark-theme');
    await page.reload();
    await expect(page.locator('body')).toHaveClass('dark-theme');
});

test.describe('offline', () => {
    test.use({ serviceWorkers: 'allow' });

    test('the app opens and reads without a connection', async ({ page, context }) => {
        await page.evaluate(() => navigator.serviceWorker.ready);
        await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
        await context.setOffline(true);
        await page.goto('./?from=test');
        await expect(page.locator('.pdf-card')).toHaveCount(texts.length);
        await card(page, 'Durga Suktam').locator('.meaning-badge').click();
        await expect(page.locator('#text-content h2').first()).toBeVisible();
        expect(await page.evaluate(async url => (await fetch(url)).status, texts.find(text => text.title === 'Durga Suktam').bgSvg)).toBe(200);
    });
});
