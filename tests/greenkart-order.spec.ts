// Author: Ghada Trabelsi
// Spec: specs/checkout-flow.md
// Seed: tests/seed.spec.ts

import { test, expect, type Dialog, type Page } from '@playwright/test';

const BASE_URL = 'https://rahulshettyacademy.com/seleniumPractise/#/';

async function addProduct(page: Page, productName: string) {
  const productCard = page
    .locator('.product')
    .filter({ has: page.getByRole('heading', { name: productName, exact: true }) })
    .first();
  await productCard.getByRole('button', { name: 'ADD TO CART' }).click();
}

async function expectHeaderCounters(page: Page, items: string, price: string) {
  const itemsRow = page.getByRole('row', { name: /Items\s*:/i });
  const priceRow = page.getByRole('row', { name: /Price\s*:/i });

  await expect(itemsRow.locator('strong')).toHaveText(items);
  await expect(priceRow.locator('strong')).toHaveText(price);
}

async function goToCountryWithTwoProducts(page: Page) {
  await page.goto(BASE_URL);
  await addProduct(page, 'Brocolli - 1 Kg');
  await addProduct(page, 'Cauliflower - 1 Kg');
  await page.getByRole('link', { name: 'Cart' }).click();
  await page.getByRole('button', { name: 'PROCEED TO CHECKOUT' }).click();
  await page.getByRole('button', { name: 'Place Order' }).click();
  await expect(page).toHaveURL(/#\/country$/);
}

async function clickProceedWithOptionalDialog(page: Page): Promise<Dialog | null> {
  const dialogPromise = page.waitForEvent('dialog', { timeout: 1200 }).catch(() => null);
  await page.getByRole('button', { name: 'Proceed' }).click();
  const dialog = await dialogPromise;
  if (dialog) {
    await dialog.dismiss();
  }
  return dialog;
}

test.describe('Checkout Flow', () => {
  test('Complete script based on specs/checkout-flow.md', async ({ page }) => {
    // 1. Open https://rahulshettyacademy.com/seleniumPractise/#/ with a clean state.
    await page.goto(BASE_URL);
    await expect(page.locator('.brand.greenLogo')).toBeVisible();
    await expectHeaderCounters(page, '0', '0');

    // 2. Add Brocolli - 1 Kg using ADD TO CART.
    await addProduct(page, 'Brocolli - 1 Kg');
    await expectHeaderCounters(page, '1', '120');

    // 3. Add Cauliflower - 1 Kg using ADD TO CART.
    await addProduct(page, 'Cauliflower - 1 Kg');
    await expectHeaderCounters(page, '2', '180');

    // 4. Open the mini-cart via Cart.
    await page.getByRole('link', { name: 'Cart' }).click();
    await expect(page.getByRole('listitem').filter({ hasText: 'Brocolli - 1 Kg' })).toBeVisible();
    await expect(page.getByRole('listitem').filter({ hasText: 'Cauliflower - 1 Kg' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'PROCEED TO CHECKOUT' })).toBeVisible();

    // 5. Click PROCEED TO CHECKOUT.
    await page.getByRole('button', { name: 'PROCEED TO CHECKOUT' }).click();
    await expect(page).toHaveURL(/#\/cart$/);
    await expect(page.getByRole('row', { name: /Brocolli - 1 Kg/i })).toBeVisible();
    await expect(page.getByRole('row', { name: /Cauliflower - 1 Kg/i })).toBeVisible();
    await expect(page.getByText(/No\. of Items\s*:\s*2/i)).toBeVisible();
    await expect(page.locator('.totAmt')).toHaveText('180');
    await expect(page.getByText(/Total After Discount\s*:\s*180/i)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Place Order' })).toBeVisible();

    // 6. Click Place Order to open country selection.
    await page.getByRole('button', { name: 'Place Order' }).click();
    await expect(page).toHaveURL(/#\/country$/);
    await expect(page.getByText('Choose Country')).toBeVisible();
    await expect(page.getByRole('combobox')).toBeVisible();
    await expect(page.getByRole('checkbox')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Proceed' })).toBeVisible();

    // 7. Select India from the country list.
    await page.getByRole('combobox').selectOption('India');
    await expect(page.getByRole('combobox')).toHaveValue('India');

    // 1. On country page, keep Select and click Proceed (with terms checked).
    await goToCountryWithTwoProducts(page);
    await page.getByRole('checkbox').check();
    const invalidCountryDialog = await clickProceedWithOptionalDialog(page);
    if (invalidCountryDialog) {
      expect(invalidCountryDialog.message()).not.toBe('');
    }
    await expect(page).toHaveURL(/#\/country$/);

    // 2. Select India but keep terms unchecked, then click Proceed.
    await goToCountryWithTwoProducts(page);
    await page.getByRole('combobox').selectOption('India');
    await expect(page.getByRole('checkbox')).not.toBeChecked();
    const invalidTermsDialog = await clickProceedWithOptionalDialog(page);
    if (invalidTermsDialog) {
      expect(invalidTermsDialog.message()).not.toBe('');
    }
    await expect(page).toHaveURL(/#\/country$/);

    // 3. Check terms after selecting country, then click Proceed (simulation).
    await page.getByRole('checkbox').check();
    await expect(page.getByRole('checkbox')).toBeChecked();
    const successDialog = await clickProceedWithOptionalDialog(page);
    if (successDialog) {
      expect(successDialog.message()).not.toBe('');
    }

    // 1. Remove one item from mini-cart before checkout, then verify totals.
    await page.goto(BASE_URL);
    await addProduct(page, 'Brocolli - 1 Kg');
    await addProduct(page, 'Cauliflower - 1 Kg');
    await page.getByRole('link', { name: 'Cart' }).click();
    await page.getByRole('link', { name: '×' }).first().click();
    await expectHeaderCounters(page, '1', '60');
    await page.getByRole('button', { name: 'PROCEED TO CHECKOUT' }).click();
    await expect(page).toHaveURL(/#\/cart$/);
    await expect(page.getByRole('row', { name: /Cauliflower - 1 Kg/i })).toBeVisible();

    // 2. Use search to filter Brocolli/Cauliflower, then add to cart.
    await page.goto(BASE_URL);
    const search = page.getByRole('searchbox', { name: 'Search for Vegetables and Fruits' });
    await search.fill('broc');
    await expect(page.getByRole('heading', { name: 'Brocolli - 1 Kg' })).toBeVisible();
    await addProduct(page, 'Brocolli - 1 Kg');

    await search.fill('cauli');
    await expect(page.getByRole('heading', { name: 'Cauliflower - 1 Kg' })).toBeVisible();
    await addProduct(page, 'Cauliflower - 1 Kg');

    await search.clear();
    await expectHeaderCounters(page, '2', '180');

  // 3. Navigate back from country page to cart.
    await page.getByRole('link', { name: 'Cart' }).click();
    await page.getByRole('button', { name: 'PROCEED TO CHECKOUT' }).click();
    await page.getByRole('button', { name: 'Place Order' }).click();
    await expect(page).toHaveURL(/#\/country$/);

    await page.goBack();
    await expect(page).toHaveURL(/#\/cart$/);
    await expect(page.getByText(/Total After Discount\s*:\s*180/i)).toBeVisible();
  });
});
