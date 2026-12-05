
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const baseURL = process.env.BASE_URL || 'http://localhost:3000';
const toolsFolder = path.join(__dirname, '..', 'Tools');

function getHtmlFiles(folder) {
    let files = [];

    for (const item of fs.readdirSync(folder, { withFileTypes: true })) {
        const fullPath = path.join(folder, item.name);

        if (item.isDirectory()) {
            files = files.concat(getHtmlFiles(fullPath));
        } else if (item.isFile() && item.name.endsWith('.html')) {
            files.push(fullPath);
        }
    }

    return files;
}

const pages = getHtmlFiles(toolsFolder);

test.describe('OnlineToolCollection - Page Health Check', () => {

    for (const file of pages) {
        const relativePath = path.relative(
            path.join(__dirname, '..'),
            file
        ).replace(/\\/g, '/');

        const url = '/' + relativePath;

        test(`Check ${relativePath}`, async ({ page }) => {
            const errors = [];

            page.on('pageerror', error => {
                errors.push(`JavaScript error: ${error.message}`);
            });

            page.on('requestfailed', request => {
    const errorText = request.failure()?.errorText || '';
    const requestUrl = request.url();

    const isAbortedAudioRequest =
        errorText.includes('ERR_ABORTED') &&
        /\.(mp3|wav)(?:[?#]|$)/i.test(requestUrl);

    if (isAbortedAudioRequest) {
        return;
    }

    errors.push(
        `Request failed: ${requestUrl} - ${errorText}`
    );
});

            const response = await page.goto(baseURL + url, {
                waitUntil: 'domcontentloaded',
                timeout: 30000
            });

            expect(response, `No response received for ${url}`).not.toBeNull();

            expect(
                response.status(),
                `HTTP error for ${url}`
            ).toBeLessThan(400);

            await page.waitForTimeout(1000);

            expect(
                errors,
                `Errors found on ${url}:\n${errors.join('\n')}`
            ).toEqual([]);
        });
    }
});
const mainPages = [
    '/',
    '/about.html',
    '/contact.html',
    '/privacy.html'
];

test.describe('Main Website Pages', () => {
    for (const url of mainPages) {
        test(`Check main page ${url}`, async ({ page }) => {
            const response = await page.goto(baseURL + url);

            expect(response).not.toBeNull();
            expect(response.status()).toBeLessThan(400);
        });
    }
});


const pagesToAudit = [
    ...pages.map(file =>
        '/' + path.relative(
            path.join(__dirname, '..'),
            file
        ).replace(/\\/g, '/')
    ),
    ...mainPages
];

test.describe('Automatic Internal Link Audit', () => {

    for (const sourcePath of [...new Set(pagesToAudit)]) {

        test(`Check internal links on ${sourcePath}`, async ({ page }) => {

            const errors = [];

            await page.goto(baseURL + sourcePath, {
                waitUntil: 'domcontentloaded',
                timeout: 30000
            });

            await page.waitForTimeout(1000);

            const links = await page.locator('a[href]').evaluateAll(anchors =>
                anchors.map(anchor => anchor.getAttribute('href'))
            );

            const checkedLinks = new Set();

            for (const href of links) {

                if (
                    !href ||
                    href.startsWith('#') ||
                    href.startsWith('javascript:') ||
                    href.startsWith('mailto:') ||
                    href.startsWith('blob:') ||
                    href.startsWith('tel:') ||
                    href.startsWith('data:') ||
                    href.includes('${')
                ) {
                    continue;
                }

                let target;

                try {
                    target = new URL(href, page.url());
                } catch {
                    continue;
                }

                if (target.origin !== new URL(baseURL).origin) {
                    continue;
                }

                target.hash = '';

                const targetUrl = target.toString();

                if (checkedLinks.has(targetUrl)) {
                    continue;
                }

                checkedLinks.add(targetUrl);

                try {
                    const response = await page.request.get(targetUrl, {
                        timeout: 15000
                    });

                    if (response.status() >= 400) {
                        errors.push(
                            `${response.status()} | ${targetUrl}`
                        );
                    }
                } catch (error) {
                    errors.push(
                        `Request failed | ${targetUrl} | ${error.message}`
                    );
                }
            }

            expect(
                errors,
                `Broken internal links found on ${sourcePath}:\n${errors.join('\n')}`
            ).toEqual([]);
        });
    }
});
