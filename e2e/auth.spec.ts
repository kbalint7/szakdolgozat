import { expect, test } from '@playwright/test';

import { login, ownerWithCompany, PASSWORD, register, uniqueEmail } from './helpers';

test.describe('AUTH-1 … AUTH-3', () => {
  test('protected routes redirect to the login page', async ({ page }) => {
    await page.goto('/dashboard/profile');
    await expect(page).toHaveURL(/\/login\?next=%2Fdashboard%2Fprofile/);
    await expect(page.getByRole('button', { name: 'Bejelentkezés' })).toBeVisible();
  });

  test('registration validates the password policy in Hungarian, then signs in', async ({ page }) => {
    await page.goto('/register');
    await page.getByLabel('Vezetéknév').fill('Kiss');
    await page.getByLabel('Keresztnév').fill('Anna');
    await page.getByLabel('E-mail-cím').fill(uniqueEmail('anna'));
    await page.getByLabel('Jelszó').fill('gyenge');
    await page.getByRole('button', { name: 'Regisztráció' }).click();
    const unmet = page.locator('[data-state="unmet"]');
    await expect(unmet.filter({ hasText: '8–128 karakter' })).toBeVisible();
    await expect(unmet.filter({ hasText: 'nagybetű' })).toBeVisible();
    await expect(unmet.filter({ hasText: 'számjegy' })).toBeVisible();
    await expect(unmet.filter({ hasText: 'kisbetű' })).toHaveCount(0);

    await page.getByLabel('Jelszó').fill(PASSWORD);
    await page.getByRole('button', { name: 'Regisztráció' }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole('heading', { name: 'Üdv, Kiss Anna!' })).toBeVisible();
  });

  test('a duplicate email is rejected and a wrong password gives one generic error', async ({ page }) => {
    const email = uniqueEmail('dup');
    await register(page, { lastName: 'Első', firstName: 'Fiók', email });
    await expect(page).toHaveURL(/\/dashboard$/);
    await page.context().clearCookies();

    await register(page, { lastName: 'Második', firstName: 'Fiók', email });
    await expect(page.getByText('Ezzel az e-mail-címmel már regisztráltak.')).toBeVisible();

    await login(page, email, 'RosszJelszo1');
    await expect(page.getByText('Hibás e-mail-cím vagy jelszó.')).toBeVisible();
    await login(page, 'nincs.ilyen@e2e.test', 'RosszJelszo1');
    await expect(page.getByText('Hibás e-mail-cím vagy jelszó.')).toBeVisible();
  });
});

test("BR-15: another company's pages and the admin area answer with HTTP 404", async ({ page }) => {
  const a = await ownerWithCompany(page, 'A Kft.');
  await page.context().clearCookies();
  const b = await ownerWithCompany(page, 'B Kft.');

  const own = await page.goto(`${b.companyUrl}/rules`);
  expect(own?.status()).toBe(200);

  for (const path of [a.companyUrl, `${a.companyUrl}/employees`, '/dashboard/companies/not-a-uuid', '/admin']) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
    await expect(page.getByRole('heading', { name: 'Az oldal nem található' })).toBeVisible();
  }
});

test('unknown products, plans, employees and pools answer with HTTP 404', async ({ page }) => {
  const unknown = '00000000-0000-4000-8000-000000000000';
  const expectNotFound = async (path: string) => {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
    await expect(page.getByRole('heading', { name: 'Az oldal nem található' })).toBeVisible();
  };

  expect((await page.goto('/products/ide-pro'))?.status()).toBe(200);
  await expectNotFound('/products/nincs-ilyen');

  const { companyUrl } = await ownerWithCompany(page, 'Nincs Ilyen Kft.');
  await expectNotFound(`/dashboard/purchase/${unknown}`);
  await expectNotFound(`${companyUrl}/employees/${unknown}`);
  await expectNotFound(`${companyUrl}/licenses/${unknown}`);

  await page.context().clearCookies();
  await login(page, 'admin@licenckezelo.test', 'Admin1234');
  await expect(page).not.toHaveURL(/\/login/);
  expect((await page.goto('/admin/products/new'))?.status()).toBe(200);
  await expectNotFound(`/admin/products/${unknown}`);
});
