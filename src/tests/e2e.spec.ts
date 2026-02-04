import { test, expect } from '@playwright/test';

test('Sophia E2E: Create Note, Type, and Persist', async ({ page }) => {
    // 1. Open App
    await page.goto('http://localhost:3001');

    // 2. Check title or canvas presence
    await expect(page.locator('.react-flow')).toBeVisible();

    // 3. Select Note Tool
    await page.getByTitle('Note').click();

    // 4. Click on Canvas to creating Note
    // We click slightly offset from center to avoid other elements
    await page.mouse.click(400, 300);

    // 5. Verify Note Appears
    const note = page.locator('.drag-handle', { hasText: 'NOTE' }).first();
    await expect(note).toBeVisible();

    // 6. Type into the editor (TipTap)
    // TipTap uses ContentEditable, so we locate the .ProseMirror class
    const editor = page.locator('.ProseMirror');
    await expect(editor).toBeVisible();

    await editor.click();
    await editor.fill('Hello from Playwright');

    // 7. Verification: Text is there
    await expect(page.getByText('Hello from Playwright')).toBeVisible();

    // 8. Reload Page (Persistence Check)
    await page.reload();

    // 9. Wait for load
    await expect(page.locator('.react-flow')).toBeVisible();
    await expect(page.getByText('Hello from Playwright')).toBeVisible();
});
