import { test } from '@playwright/test';

test('Login with provided credentials', async ({ page }) => {
    const errors: string[] = [];

    page.on('console', msg => {
        const text = msg.text();
        if (text.includes('error') || text.includes('Error') || text.includes('failed')) {
            errors.push(`Console: ${text}`);
            console.log('Browser console:', text);
        }
    });

    page.on('pageerror', err => {
        errors.push(`Page error: ${err.message}`);
        console.log('Page error:', err.message);
    });

    page.on('response', resp => {
        if (resp.status() >= 400) {
            errors.push(`HTTP ${resp.status()}: ${resp.url()}`);
            console.log(`HTTP ${resp.status()}:`, resp.url());
        }
    });

    console.log('Navigating to login page...');
    await page.goto('http://localhost:3000/login');

    console.log('Waiting for page to load...');
    await page.waitForLoadState('domcontentloaded');

    console.log('Filling in email...');
    await page.waitForSelector('#email', { timeout: 5000 });
    await page.fill('#email', 'darielaguilar2012@gmail.com');

    console.log('Filling in password...');
    await page.fill('#password', 'Prueba123');

    console.log('Submitting login form...');
    const responsePromise = page.waitForResponse(resp =>
        resp.url().includes('auth/v1/token') ||
        resp.url().includes('auth/v1/signin') ||
        resp.url().includes('/auth/v1')
    );

    await page.click('button[type="submit"]');

    console.log('Waiting for auth response...');
    const response = await responsePromise;

    console.log('Response status:', response.status());
    console.log('Response URL:', response.url());

    const responseBody = await response.text();
    console.log('Response body (first 500 chars):', responseBody.substring(0, 500));

    console.log('Checking for redirect...');
    try {
        await page.waitForURL('http://localhost:3000/', { timeout: 10000 });
        console.log('Login successful! Redirected to home page.');
        await page.screenshot({ path: 'test-login-success.png' });
    } catch (e) {
        console.log('No redirect to home page. Checking for errors...');
        const errorElement = await page.$('p.text-red-500');
        if (errorElement) {
            const errorText = await errorElement.textContent();
            console.log('Error displayed on page:', errorText);
        }
        await page.screenshot({ path: 'test-login-error.png' });
        throw e;
    }

    if (errors.length > 0) {
        console.log('\n=== ERRORS FOUND ===');
        errors.forEach((err, i) => console.log(`${i + 1}. ${err}`));
    } else {
        console.log('\n=== NO ERRORS ===');
    }
});
