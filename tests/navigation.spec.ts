import { test, expect, Page } from '@playwright/test';
import { DateTime } from 'luxon';

// Define the page variable in the outer scope for hooks to access
let page: Page;

test.describe('OrangeHRM Contact Sales Flow', () => {
    test.describe.configure({ mode: 'serial' });

    test.beforeEach(async ({ browser }) => {
        // Create a fresh context and page before the tests run
        const context = await browser.newContext();
        page = await context.newPage();
    });

    test.afterEach(async () => {
        await page.close();
    });

    test('Google Search and Navigation', async () => {
        // 1. Navigate to Google
        await page.goto('https://www.google.com');
        
        const searchBox = page.locator('textarea[name="q"]');
        await searchBox.fill('Orange HRM demo');
        await page.keyboard.press('Enter');

        // Note: Playwright's auto-wait usually handles this, 
        // but manually pausing for CAPTCHA :
        await page.pause(); 

        await expect(page).toHaveTitle(/Orange HRM demo - Google Search/);

        // Navigation Demo
        await page.goBack();
        await expect(page).toHaveURL(/google.com/);
        await page.goForward();

        
        // Screenshot with timestamp
        const timestamp = DateTime.now().toFormat('yyyy-MM-dd_HH-mm');
        await page.screenshot({ 
            path: `./screenshot_google/results_${timestamp}.png`, 
            fullPage: true 
        });

    });

    test('OrangeHRM Form Submission', async () => {
        await page.goto('https://www.orangehrm.com/');
        const rejectAll = page.getByRole('button', { name: 'Deny' });
        if (await rejectAll.isVisible()) {
            await rejectAll.click();
        }

        await page.getByRole('link', { name: 'Contact Sales' }).first().click();
        
        await page.getByLabel('Full Name').fill('Vikram Rathode');
        await page.getByLabel('Phone Number').fill('1234567890');
        await page.getByLabel('Company Name').fill('IT Solutions');
        await page.getByRole('textbox', { name: 'Email' }).fill('rathodeitsolutions.test@test.com');

        await page.getByLabel('Country').selectOption('India');
        await page.getByLabel('No of Employees').selectOption('11 - 50');
        await page.getByLabel('Job Title').fill('Fresher');

        console.log('Action Required: Please solve the reCAPTCHA...');
        await page.pause(); 

        await page.locator('#Form_getForm_action_submitForm').click();

        // Screenshot with timestamp
        const timestamp = DateTime.now().toFormat('yyyy-MM-dd_HH-mm');
        await page.screenshot({ 
            path: `./screenshot_nav/results_${timestamp}.png`, 
            fullPage: true 
        });

        await page.getByLabel('Your Message').fill('Requesting demo session');
        await page.locator('#Form_getForm_action_submitForm').click();
    });

    
});