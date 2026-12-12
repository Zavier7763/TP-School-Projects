import { test, expect } from '@playwright/test';
import './playwright-coverage.js';

const BASE_URL = 'http://localhost:5050';

test.describe.serial('Positive tests', () => {

  test('Frontend success case 1: Modal opens and correctly populates data', async ({ page }) => {
    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });

    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    const name = await page.locator('#update-name').inputValue();
    const description = await page.locator('#update-description').inputValue();
    const timeRequired = await page.locator('#update-time-required').inputValue();
    const servings = await page.locator('#update-servings').inputValue();
    const difficulty = await page.locator('#update-difficulty').inputValue();

    expect(name.length).toBeGreaterThan(0);
    expect(description.length).toBeGreaterThan(0);
    expect(timeRequired.length).toBeGreaterThan(0);
    expect(servings.length).toBeGreaterThan(0);
    expect(['Easy', 'Medium', 'Hard']).toContain(difficulty);

    const ingredientCount = await page.locator('.ingredient-field').count();
    const stepCount = await page.locator('.step-field').count();
    expect(ingredientCount).toBeGreaterThan(0);
    expect(stepCount).toBeGreaterThan(0);
  });

  test('Frontend success case 2: Submitting updated recipe data', async ({ page }) => {
    await page.addInitScript(() => {
      window.location.reload = () => { };
    });

    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await page.fill('#update-name', 'Updated Recipe Name');
    await page.fill('#update-description', 'Updated recipe description');
    await page.fill('#update-time-required', '45 minutes');
    await page.fill('#update-servings', '6');
    await page.selectOption('#update-difficulty', 'Medium');

    const ingredients = await page.locator('.ingredient-field').all();
    for (let i = 0; i < ingredients.length; i++) {
      await ingredients[i].fill(`Updated Ingredient ${i + 1}`);
    }

    const steps = await page.locator('.step-field').all();
    for (let i = 0; i < steps.length; i++) {
      await steps[i].fill(`Updated Step ${i + 1}`);
    }

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toContain('Recipe updated successfully');
  });

  test('Frontend success case 3: Add/remove ingredient/step fields then submit', async ({ page }) => {
    await page.addInitScript(() => {
      window.location.reload = () => { };
    });

    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    const initialIngredientCount = await page.locator('.ingredient-field').count();
    const initialStepCount = await page.locator('.step-field').count();

    await page.click('#update-add-ingredient-btn');
    await page.click('#update-add-ingredient-btn');

    let currentIngredientCount = await page.locator('.ingredient-field').count();
    expect(currentIngredientCount).toBe(initialIngredientCount + 2);

    const allIngredients = await page.locator('.ingredient-field').all();
    await allIngredients[allIngredients.length - 2].fill('New Ingredient 1');
    await allIngredients[allIngredients.length - 1].fill('New Ingredient 2');

    const removeIngredientBtns = await page.locator('#update-ingredient-list .remove-btn').all();
    await removeIngredientBtns[removeIngredientBtns.length - 1].click();

    currentIngredientCount = await page.locator('.ingredient-field').count();
    expect(currentIngredientCount).toBe(initialIngredientCount + 1);

    await page.click('#update-add-step-btn');
    await page.click('#update-add-step-btn');

    let currentStepCount = await page.locator('.step-field').count();
    expect(currentStepCount).toBe(initialStepCount + 2);

    const allSteps = await page.locator('.step-field').all();
    await allSteps[allSteps.length - 2].fill('New Step 1');
    await allSteps[allSteps.length - 1].fill('New Step 2');

    const removeStepBtns = await page.locator('#update-step-list .remove-btn').all();
    await removeStepBtns[removeStepBtns.length - 1].click();

    currentStepCount = await page.locator('.step-field').count();
    expect(currentStepCount).toBe(initialStepCount + 1);

    await page.fill('#update-name', 'Recipe with Dynamic Fields');
    await page.fill('#update-description', 'Testing add/remove functionality');
    await page.fill('#update-time-required', '30 minutes');
    await page.fill('#update-servings', '4');
    await page.selectOption('#update-difficulty', 'Easy');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toContain('Recipe updated successfully');
  });

  test('Frontend success case 4: Clicking back arrow closes update modal', async ({ page }) => {
    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await page.click('#update-back-arrow');

    await expect(page.locator('#update-recipe-modal')).toBeHidden({ timeout: 5000 });
  });

});

test.describe.serial('Negative Tests for /recipe + Handling URL Parameters', () => {

  test('Frontend error case 1: Handling error processing URL parameters gracefully', async ({ page }) => {
    let consoleError = '';

    page.on('console', msg => {
      if (msg.type() === 'error') consoleError += msg.text();
    });

    await page.addInitScript(() => {
      (window as any).URLSearchParams = function () {
        throw new Error('Simulated URLSearchParams error');
      };
    });

    await page.goto(`${BASE_URL}/?id=1`);

    await expect(page.locator('#update-recipe-modal')).toBeHidden();
    expect(consoleError).toContain('Error processing URL parameters');
  });

  test('Frontend error case 2: Shows error alert when /recipes endpoint fails', async ({ page }) => {
    await page.route('**/recipes', route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' })
      });
    });

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('Could not load recipes (status 500).');
  });

  test('Frontend error case 3: Shows error alert when /recipes returns non-JSON content-type', async ({ page }) => {
    await page.route('**/recipes', route => {
      route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: '<html><body>This is HTML, not JSON</body></html>'
      });
    });

    let consoleErrorMsg = '';
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrorMsg = msg.text();
      }
    });

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });

    expect(consoleErrorMsg).toContain('Expected JSON but got:');

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('Server returned unexpected data when loading recipes.');
  });

  test('Frontend error case 4: Shows error alert when /recipes returns empty content-type', async ({ page }) => {
    await page.route('**/recipes', route => {
      route.fulfill({
        status: 200,
        headers: {},
        body: '<html><body>No content-type header</body></html>'
      });
    });

    let consoleErrorMsg = '';
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrorMsg = msg.text();
      }
    });

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });

    expect(consoleErrorMsg).toContain('Expected JSON but got:');

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('Server returned unexpected data when loading recipes.');
  });

  test('Frontend error case 5: Shows error alert when /recipes response body is invalid JSON', async ({ page }) => {
    await page.route('**/recipes', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: '{invalid json content that cannot be parsed'
      });
    });

    let consoleErrorMsg = '';
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrorMsg = msg.text();
      }
    });

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });

    expect(consoleErrorMsg).toContain('Failed to parse JSON response');

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('Invalid JSON from server.');
  });

  test('Frontend error case 6: Shows error alert when recipe ID is not found', async ({ page }) => {
    await page.route('**/recipes', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { id: 99, name: 'Different Recipe', description: 'Not the one we want' }
        ])
      });
    });

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('Recipe not found.');
  });
});

test.describe.serial('Negative tests for form validation', () => {

  test('Frontend error case 7: Shows alert when recipe name is empty', async ({ page }) => {
    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await page.fill('#update-name', '');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('Name is required.');
  });

  test('Frontend error case 8: Shows alert when recipe description is empty', async ({ page }) => {
    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await page.fill('#update-description', '');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('Description is required.');
  });

  test('Frontend error case 9: Shows alert when ingredients list is empty', async ({ page }) => {
    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    const ingredients = await page.locator('.ingredient-field').all();
    for (let i = 0; i < ingredients.length; i++) {
      await ingredients[i].fill('');
    }

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('All ingredients must be filled.');
  });

  test('Frontend error case 10: Shows alert when steps list is empty', async ({ page }) => {
    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    const steps = await page.locator('.step-field').all();
    for (let i = 0; i < steps.length; i++) {
      await steps[i].fill('');
    }

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('All steps must be filled.');
  });

  test('Frontend error case 11: Shows alert when time required is empty', async ({ page }) => {
    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await page.fill('#update-time-required', '');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('Time Required is required.');
  });

  test('Frontend error case 12: Shows alert when time required format is invalid', async ({ page }) => {
    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await page.fill('#update-time-required', 'invalid time format');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toContain("Enter a valid time (e.g., '20 minutes', '30 mins', '1 hour', '1h 30m')");
  });

  test('Frontend error case 13: Shows alert when servings value is not a number', async ({ page }) => {
    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await page.evaluate(() => {
      const el = document.querySelector('#update-servings') as HTMLInputElement;
      if (!el) return;
      el.value = 'abc';
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('Servings is required.');
  });

  test('Frontend error case 14: Shows alert when servings value is non-integer', async ({ page }) => {
    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await page.evaluate(() => {
      const el = document.querySelector('#update-servings') as HTMLInputElement;
      if (!el) return;
      el.setAttribute('step', 'any');
      el.value = '2.5';
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('Servings must be a whole number.');
  });

  test('Frontend error case 15: Shows alert when servings value is less than or equal to 0', async ({ page }) => {
    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await page.fill('#update-servings', '-5');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('Servings must be a positive number.');
  });

  test('Frontend error case 16: Shows alert when difficulty is not selected', async ({ page }) => {
    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await page.evaluate(() => {
      const el = document.querySelector('#update-difficulty') as HTMLSelectElement;
      if (!el) return;

      if (![...el.options].some(o => o.value === '')) {
        const opt = document.createElement('option');
        opt.value = '';
        opt.textContent = 'Select...';
        el.insertBefore(opt, el.firstChild);
      }

      el.value = '';
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });


    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('Difficulty is required.');
  });
});

test.describe.serial('Negative tests for /update_recipe/:id', () => {

  test('Frontend error case 17: Logs non-JSON response from /update_recipe/:id and still continues', async ({ page }) => {
    await page.route('**/update_recipe/**', route => {
      route.fulfill({
        status: 200,
        contentType: 'text/plain',
        body: 'OK'
      });
    });

    const consoleErrPromise = new Promise<string>(resolve => {
      page.on('console', msg => {
        if (msg.type() === 'error' && msg.text().includes('Non-JSON response from server')) {
          resolve(msg.text());
        }
      });
    });

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.goto(`${BASE_URL}/?id=1`);
    await expect(page.locator('#update-recipe-modal')).toBeVisible();

    await page.fill('#update-name', 'Ok Name');
    await page.fill('#update-description', 'Ok Desc');
    await page.fill('#update-time-required', '20 minutes');
    await page.fill('#update-servings', '2');

    await page.locator('#update-form').evaluate((f: HTMLFormElement) => f.requestSubmit());

    const consoleErr = await consoleErrPromise;
    expect(consoleErr).toContain('Non-JSON response from server');

    const alertMsg = await alertPromise;
    expect(alertMsg).toContain('Recipe updated successfully');
  });

  test('Frontend error case 18: Shows default error alert when /update_recipe/:id returns non-200 and message cannot be parsed', async ({ page }) => {
    await page.route('**/update_recipe/**', route => {
      route.fulfill({
        status: 500,
        contentType: 'text/plain',
        body: 'server error'
      });
    });

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.goto(`${BASE_URL}/?id=1`);

    await page.waitForResponse(res =>
      res.url().includes('/recipes') && res.status() === 200
    );

    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await page.fill('#update-name', 'Ok Name');
    await page.fill('#update-description', 'Ok Desc');
    await page.fill('#update-time-required', '20 minutes');
    await page.fill('#update-servings', '2');

    await page.locator('#update-form').evaluate((f: HTMLFormElement) => f.requestSubmit());

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('Error updating recipe (status 500).');
  });

  test('Frontend error case 19: Shows custom error message from JSON response when status is non-200', async ({ page }) => {
    await page.route('**/update_recipe/**', route => {
      route.fulfill({
        status: 404,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Recipe not found for that id.' })
      });
    });

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.goto(`${BASE_URL}/?id=1`);
    await expect(page.locator('#update-recipe-modal')).toBeVisible();

    await page.fill('#update-name', 'Ok Name');
    await page.fill('#update-description', 'Ok Desc');
    await page.fill('#update-time-required', '20 minutes');
    await page.fill('#update-servings', '2');

    await page.locator('#update-form').evaluate((f: HTMLFormElement) => f.requestSubmit());

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('Recipe not found for that id.');
  });

  test('Frontend error case 20: Logs network/unexpected error and shows error alert', async ({ page }) => {
    await page.route('**/update_recipe/**', route => {
      route.abort('failed');
    });

    const consoleErrPromise = new Promise<string>(resolve => {
      page.on('console', msg => {
        if (msg.type() === 'error' && msg.text().includes('Network or server error')) {
          resolve(msg.text());
        }
      });
    });

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.goto(`${BASE_URL}/?id=1`);
    await expect(page.locator('#update-recipe-modal')).toBeVisible();

    await page.fill('#update-name', 'Ok Name');
    await page.fill('#update-description', 'Ok Desc');
    await page.fill('#update-time-required', '20 minutes');
    await page.fill('#update-servings', '2');

    await page.locator('#update-form').evaluate((f: HTMLFormElement) => f.requestSubmit());

    const consoleErr = await consoleErrPromise;
    expect(consoleErr).toContain('Network or server error');

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('Failed to update recipe — network or server error.');
  });
});

test.describe.serial('Edge cases for name field', () => {

  test('Edge case: Minimum valid name length (1 character)', async ({ page }) => {
    await page.addInitScript(() => {
      window.location.reload = () => { };
    });

    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await page.fill('#update-name', 'A');
    await page.fill('#update-description', 'Valid description');
    await page.fill('#update-time-required', '20 minutes');
    await page.fill('#update-servings', '2');
    await page.selectOption('#update-difficulty', 'Easy');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toContain('Recipe updated successfully');
  });

  test('Edge case: Whitespace-only name should fail validation', async ({ page }) => {
    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await page.fill('#update-name', '   ');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('Name is required.');
  });

  test('Edge case: Very long name (2000 characters)', async ({ page }) => {
    await page.addInitScript(() => {
      window.location.reload = () => { };
    });

    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    const longName = 'A'.repeat(2000);
    await page.fill('#update-name', longName);
    await page.fill('#update-description', 'Valid description');
    await page.fill('#update-time-required', '20 minutes');
    await page.fill('#update-servings', '2');
    await page.selectOption('#update-difficulty', 'Easy');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toContain('Recipe updated successfully');
  });

  test('Edge case: Special characters in name', async ({ page }) => {
    await page.addInitScript(() => {
      window.location.reload = () => { };
    });

    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await page.fill('#update-name', 'Recipe "A" \'B\' \\C & Spicy Noodles');
    await page.fill('#update-description', 'Valid description');
    await page.fill('#update-time-required', '20 minutes');
    await page.fill('#update-servings', '2');
    await page.selectOption('#update-difficulty', 'Easy');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toContain('Recipe updated successfully');
  });
});

test.describe.serial('Edge cases for description field', () => {

  test('Edge case: Minimum valid description length (1 character)', async ({ page }) => {
    await page.addInitScript(() => {
      window.location.reload = () => { };
    });

    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await page.fill('#update-name', 'Valid name');
    await page.fill('#update-description', 'A');
    await page.fill('#update-time-required', '20 minutes');
    await page.fill('#update-servings', '2');
    await page.selectOption('#update-difficulty', 'Easy');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toContain('Recipe updated successfully');
  });

  test('Edge case: Whitespace-only description should fail validation', async ({ page }) => {
    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await page.fill('#update-description', '   ');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('Description is required.');
  });

  test('Edge case: Very long description (2000 characters)', async ({ page }) => {
    await page.addInitScript(() => {
      window.location.reload = () => { };
    });

    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await page.fill('#update-name', 'Valid name');
    const longDescription = 'A'.repeat(2000);
    await page.fill('#update-description', longDescription);
    await page.fill('#update-time-required', '20 minutes');
    await page.fill('#update-servings', '2');
    await page.selectOption('#update-difficulty', 'Easy');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toContain('Recipe updated successfully');
  });

  test('Edge case: Special characters in description', async ({ page }) => {
    await page.addInitScript(() => {
      window.location.reload = () => { };
    });

    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await page.fill('#update-name', 'Valid name');
    await page.fill('#update-description', 'Description with "quotes" \'apostrophes\' \\backslash & ampersand emoji');
    await page.fill('#update-time-required', '20 minutes');
    await page.fill('#update-servings', '2');
    await page.selectOption('#update-difficulty', 'Easy');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toContain('Recipe updated successfully');
  });
});

test.describe.serial('Edge cases for ingredients field', () => {

  test('Edge case: Minimum valid ingredient list size (1 item)', async ({ page }) => {
    await page.addInitScript(() => {
      window.location.reload = () => { };
    });

    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    const removeBtns = page.locator('#update-ingredient-list .remove-btn');
    while ((await removeBtns.count()) > 1) {
      await removeBtns.nth((await removeBtns.count()) - 1).click();
      await page.waitForTimeout(50);
    }

    await page.fill('.ingredient-field', 'salt');
    await page.fill('#update-name', 'Single ingredient recipe');
    await page.fill('#update-description', 'Only one ingredient present');
    await page.fill('#update-time-required', '15 minutes');
    await page.fill('#update-servings', '2');
    await page.selectOption('#update-difficulty', 'Easy');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toContain('Recipe updated successfully');
  });

  test('Edge case: Whitespace-only ingredient should fail validation', async ({ page }) => {
    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    const ingredients = await page.locator('.ingredient-field').all();
    if (ingredients.length > 0) {
      await ingredients[0].fill('   ');
      for (let i = 1; i < ingredients.length; i++) {
        await ingredients[i].fill(`Filled ${i}`);
      }
    }

    await page.fill('#update-name', 'Whitespace ingredient case');
    await page.fill('#update-description', 'One ingredient is whitespace');
    await page.fill('#update-time-required', '20 minutes');
    await page.fill('#update-servings', '2');
    await page.selectOption('#update-difficulty', 'Easy');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('All ingredients must be filled.');
  });

  test('Edge case: Mixed validity (one empty, others filled)', async ({ page }) => {
    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    const ingredients = await page.locator('.ingredient-field').all();
    if (ingredients.length > 0) {
      await ingredients[0].fill('');
      for (let i = 1; i < ingredients.length; i++) {
        await ingredients[i].fill(`Valid ${i}`);
      }
    }

    await page.fill('#update-name', 'Mixed validity ingredients');
    await page.fill('#update-description', 'One ingredient empty');
    await page.fill('#update-time-required', '25 minutes');
    await page.fill('#update-servings', '3');
    await page.selectOption('#update-difficulty', 'Medium');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('All ingredients must be filled.');
  });

  test('Edge case: Very long ingredient value (2000 characters)', async ({ page }) => {
    await page.addInitScript(() => {
      window.location.reload = () => { };
    });

    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    const longIngredient = 'X'.repeat(2000);
    const ingredients = await page.locator('.ingredient-field').all();
    if (ingredients.length > 0) {
      await ingredients[0].fill(longIngredient);
      for (let i = 1; i < ingredients.length; i++) {
        await ingredients[i].fill(`Valid ${i}`);
      }
    }

    await page.fill('#update-name', 'Long ingredient value');
    await page.fill('#update-description', 'Stress test ingredient length');
    await page.fill('#update-time-required', '30 minutes');
    await page.fill('#update-servings', '2');
    await page.selectOption('#update-difficulty', 'Hard');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toContain('Recipe updated successfully');
  });

  test('Edge case: Large ingredient list (50 items)', async ({ page }) => {
    await page.addInitScript(() => {
      window.location.reload = () => { };
    });

    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    const ingredientFields = page.locator('.ingredient-field');
    const addButton = page.locator('#update-add-ingredient-btn');
    const currentCount = await ingredientFields.count();
    const target = 50;
    const toAdd = Math.max(0, target - currentCount);
    for (let i = 0; i < toAdd; i++) {
      await addButton.click();
    }

    const allIngredients = await ingredientFields.all();
    for (let i = 0; i < allIngredients.length; i++) {
      await allIngredients[i].fill(`Ingredient ${i + 1}`);
    }

    await page.fill('#update-name', 'Fifty ingredient recipe');
    await page.fill('#update-description', 'Stress test many ingredients');
    await page.fill('#update-time-required', '90 minutes');
    await page.fill('#update-servings', '8');
    await page.selectOption('#update-difficulty', 'Hard');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toContain('Recipe updated successfully');
  });
});

test.describe.serial('Edge cases for steps field', () => {

  test('Edge case: Minimum valid step list size (1 item)', async ({ page }) => {
    await page.addInitScript(() => {
      window.location.reload = () => { };
    });

    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    const removeBtns = page.locator('#update-step-list .remove-btn');
    while ((await removeBtns.count()) > 1) {
      await removeBtns.nth((await removeBtns.count()) - 1).click();
      await page.waitForTimeout(50);
    }

    await page.fill('.step-field', 'Mix thoroughly');
    await page.fill('#update-name', 'Single step recipe');
    await page.fill('#update-description', 'Only one step present');
    await page.fill('#update-time-required', '10 minutes');
    await page.fill('#update-servings', '2');
    await page.selectOption('#update-difficulty', 'Easy');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toContain('Recipe updated successfully');
  });

  test('Edge case: Whitespace-only step should fail validation', async ({ page }) => {
    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    const steps = await page.locator('.step-field').all();
    if (steps.length > 0) {
      await steps[0].fill('   ');
      for (let i = 1; i < steps.length; i++) {
        await steps[i].fill(`Step ${i + 1}`);
      }
    }

    await page.fill('#update-name', 'Whitespace step case');
    await page.fill('#update-description', 'One step is whitespace');
    await page.fill('#update-time-required', '20 minutes');
    await page.fill('#update-servings', '2');
    await page.selectOption('#update-difficulty', 'Easy');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('All steps must be filled.');
  });

  test('Edge case: Mixed validity (one empty, others filled)', async ({ page }) => {
    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    const steps = await page.locator('.step-field').all();
    if (steps.length > 0) {
      await steps[0].fill('');
      for (let i = 1; i < steps.length; i++) {
        await steps[i].fill(`Do thing ${i + 1}`);
      }
    }

    await page.fill('#update-name', 'Mixed validity steps');
    await page.fill('#update-description', 'One step empty');
    await page.fill('#update-time-required', '25 minutes');
    await page.fill('#update-servings', '3');
    await page.selectOption('#update-difficulty', 'Medium');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('All steps must be filled.');
  });

  test('Edge case: Very long step value (2000 characters)', async ({ page }) => {
    await page.addInitScript(() => {
      window.location.reload = () => { };
    });

    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    const longStep = 'S'.repeat(2000);
    const steps = await page.locator('.step-field').all();
    if (steps.length > 0) {
      await steps[0].fill(longStep);
      for (let i = 1; i < steps.length; i++) {
        await steps[i].fill(`Step ${i + 1}`);
      }
    }

    await page.fill('#update-name', 'Long step value');
    await page.fill('#update-description', 'Stress test step length');
    await page.fill('#update-time-required', '30 minutes');
    await page.fill('#update-servings', '2');
    await page.selectOption('#update-difficulty', 'Hard');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toContain('Recipe updated successfully');
  });

  test('Edge case: Large step list (50 items)', async ({ page }) => {
    await page.addInitScript(() => {
      window.location.reload = () => { };
    });

    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    const stepFields = page.locator('.step-field');
    const addButton = page.locator('#update-add-step-btn');
    const currentCount = await stepFields.count();
    const target = 50;
    const toAdd = Math.max(0, target - currentCount);
    for (let i = 0; i < toAdd; i++) {
      await addButton.click();
    }

    const allSteps = await stepFields.all();
    for (let i = 0; i < allSteps.length; i++) {
      await allSteps[i].fill(`Step ${i + 1}`);
    }

    await page.fill('#update-name', 'Fifty step recipe');
    await page.fill('#update-description', 'Stress test many steps');
    await page.fill('#update-time-required', '120 minutes');
    await page.fill('#update-servings', '10');
    await page.selectOption('#update-difficulty', 'Hard');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toContain('Recipe updated successfully');
  });
});

test.describe.serial('Edge cases for time required field', () => {

  test('Edge case: Minimum valid duration (1 min)', async ({ page }) => {
    await page.addInitScript(() => {
      window.location.reload = () => { };
    });

    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await page.fill('#update-time-required', '1 min');
    await page.fill('#update-name', 'Time boundary min');
    await page.fill('#update-description', 'Testing minimum duration');
    await page.fill('#update-servings', '2');
    await page.selectOption('#update-difficulty', 'Easy');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toContain('Recipe updated successfully');
  });

  test('Edge case: Boundary valid hours only (1 hour)', async ({ page }) => {
    await page.addInitScript(() => {
      window.location.reload = () => { };
    });

    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await page.fill('#update-time-required', '1 hour');
    await page.fill('#update-name', 'Time boundary hour');
    await page.fill('#update-description', 'Testing hour format');
    await page.fill('#update-servings', '2');
    await page.selectOption('#update-difficulty', 'Medium');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toContain('Recipe updated successfully');
  });

  test('Edge case: Boundary valid compact format (1h 30m)', async ({ page }) => {
    await page.addInitScript(() => {
      window.location.reload = () => { };
    });

    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await page.fill('#update-time-required', '1h 30m');
    await page.fill('#update-name', 'Time boundary compact');
    await page.fill('#update-description', 'Testing compact format');
    await page.fill('#update-servings', '3');
    await page.selectOption('#update-difficulty', 'Hard');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toContain('Recipe updated successfully');
  });

  test('Edge case: Boundary valid plural minutes (20 minutes)', async ({ page }) => {
    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await page.fill('#update-time-required', '20 minutes');
    await page.fill('#update-name', 'Time boundary plural minutes');
    await page.fill('#update-description', 'Testing plural minutes');
    await page.fill('#update-servings', '2');
    await page.selectOption('#update-difficulty', 'Easy');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toContain('Recipe updated successfully');
  });

  test('Edge case: Missing unit should fail validation', async ({ page }) => {
    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await page.fill('#update-time-required', '20');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toContain('Enter a valid time');
  });

  test('Edge case: Near-miss invalid time value should fail validation', async ({ page }) => {
    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await page.fill('#update-time-required', '30 mins!!');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toContain('Enter a valid time');
  });
});

test.describe.serial('Edge cases for servings field', () => {

  const setServingsValue = async (page: any, value: string) => {
    await page.locator('#update-servings').evaluate((el: HTMLInputElement, val: string) => {
      el.setAttribute('step', 'any');
      (el as HTMLInputElement).value = val;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }, value);
  };

  test('Edge case: Empty servings should fail validation', async ({ page }) => {
    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await setServingsValue(page, '');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('Servings is required.');
  });

  test('Edge case: Whitespace-only servings should fail validation', async ({ page }) => {
    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await setServingsValue(page, '   ');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('Servings is required.');
  });

  test('Edge case: Non-numeric near-miss servings should fail validation', async ({ page }) => {
    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await setServingsValue(page, '2 servings');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('Servings is required.');
  });

  test('Edge case: Zero servings should fail positive-number validation', async ({ page }) => {
    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await setServingsValue(page, '0');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('Servings must be a positive number.');
  });

  test('Edge case: Scientific notation servings should pass required check', async ({ page }) => {
    await page.addInitScript(() => {
      window.location.reload = () => { };
    });

    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await setServingsValue(page, '1e3');
    await page.fill('#update-name', 'Scientific notation servings');
    await page.fill('#update-description', 'Testing sci notation');
    await page.fill('#update-time-required', '15 minutes');
    await page.selectOption('#update-difficulty', 'Hard');

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toContain('Recipe updated successfully');
  });
});

test.describe.serial('Edge cases for Difficulty field', () => {

  const setServingsValue = async (page: any, value: string) => {
    await page.locator('#update-servings').evaluate((el: HTMLInputElement, val: string) => {
      el.setAttribute('step', 'any');
      (el as HTMLInputElement).value = val;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }, value);
  };

  test('Edge case: Placeholder selection should fail validation', async ({ page }) => {
    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await page.evaluate(() => {
      const el = document.querySelector('#update-difficulty') as HTMLSelectElement;
      if (!el) return;

      if (![...el.options].some(o => o.value === '')) {
        const opt = document.createElement('option');
        opt.value = '';
        opt.textContent = 'Select...';
        el.insertBefore(opt, el.firstChild);
      }

      el.value = '';
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('Difficulty is required.');
  });

  test('Edge case: Tampered difficulty value not in allowed set should fail validation', async ({ page }) => {
    await page.addInitScript(() => {
      window.location.reload = () => { };
    });

    await page.goto(`${BASE_URL}/?id=1`, { waitUntil: 'networkidle' });
    await expect(page.locator('#update-recipe-modal')).toBeVisible({ timeout: 10000 });

    await page.fill('#update-name', 'Tampered difficulty');
    await page.fill('#update-description', 'Using unexpected difficulty value');
    await page.fill('#update-time-required', '20 minutes');
    await setServingsValue(page, '2');

    await page.evaluate(() => {
      const el = document.querySelector('#update-difficulty') as HTMLSelectElement;
      if (!el) return;
      el.value = 'Impossible';
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });

    const alertPromise = new Promise<string>(resolve => {
      page.once('dialog', async dialog => {
        const msg = dialog.message();
        await dialog.accept();
        resolve(msg);
      });
    });

    await page.click('#update-submit-btn');

    const alertMsg = await alertPromise;
    expect(alertMsg).toBe('Difficulty is required.');

    const selectedDifficulty = await page.locator('#update-difficulty').inputValue();
    expect(selectedDifficulty).toBe('');
  });
});