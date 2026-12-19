import { test, expect } from '@playwright/test';
const makeId = () => 1000000000 + Math.floor(Math.random() * 1000000000);

test('API: PostgreSQL CRUD, validasi, konflik, dan data persisten', async ({ request }) => {
  const id = makeId(); const otherId = makeId();
  const user = { id, nama: 'Uji API', email: `api-${id}@example.com`, umur: 25, saldo: 150000.5 };
  try {
    expect((await request.get('/api/health')).ok()).toBeTruthy();
    const create = await request.post('/api/users', { data: user }); expect(create.status()).toBe(201); expect(await create.json()).toEqual(user);
    expect(await (await request.get(`/api/users/${id}`)).json()).toEqual(user);
    const list = await (await request.get('/api/users')).json(); expect(list).toContainEqual(user);
    expect((await request.post('/api/users', { data: { ...user, email: 'different@example.com' } })).status()).toBe(409);
    expect((await request.post('/api/users', { data: { ...user, id: otherId } })).status()).toBe(409);
    for (const invalid of [{ umur: -1 }, { umur: 1.5 }, { saldo: -1 }, { email: 'bad' }, { nama: ' ' }, { id: 1.5 }, { id: null }, { saldo: '12' }]) {
      expect((await request.post('/api/users', { data: { ...user, ...invalid } })).status()).toBe(400);
    }
    expect((await request.get('/api/users/abc')).status()).toBe(400);
    expect((await request.post('/api/users', { data: '{broken', headers: { 'Content-Type': 'application/json' } })).status()).toBe(400);
    const updated = { ...user, nama: 'Uji Diperbarui', umur: null, saldo: 500 };
    expect(await (await request.put(`/api/users/${id}`, { data: updated })).json()).toEqual(updated);
    expect(await (await request.get(`/api/users/${id}`)).json()).toEqual(updated);
    expect((await request.delete(`/api/users/${id}`)).status()).toBe(204);
    expect((await request.get(`/api/users/${id}`)).status()).toBe(404);
    expect((await request.put(`/api/users/${id}`, { data: user })).status()).toBe(404);
    expect((await request.delete(`/api/users/${id}`)).status()).toBe(404);
    const defaults = await request.post('/api/users', { data: { id, nama: 'Default', email: user.email } });
    expect(defaults.status()).toBe(201); expect(await defaults.json()).toMatchObject({ umur: null, saldo: 0 });
  } finally { await request.delete(`/api/users/${id}`); }
});

test('UI desktop: tambah, reload, cari, edit, konflik email, batal dan konfirmasi hapus', async ({ page, request }) => {
  const id = makeId(); const otherId = makeId(); const name = `User UI ${id}`;
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  try {
    await page.goto('/'); await expect(page.locator('#connection')).toContainText('Database terhubung');
    await page.getByLabel('ID user').fill(String(id)); await page.getByLabel('Nama lengkap').fill(name);
    await page.getByLabel('Alamat email').fill(`ui-${id}@example.com`); await page.getByLabel('Umur', { exact: true }).fill('27'); await page.getByLabel('Saldo (Rp)').fill('25000.75');
    await page.getByRole('button', { name: '+ Tambah user', exact: true }).click();
    await expect(page.getByRole('status')).toHaveText('User berhasil ditambahkan.');
    await page.reload(); await expect(page.getByText(name, { exact: true })).toBeVisible();
    await page.getByLabel('Cari user').fill('tidak-ada-xyz'); await expect(page.getByRole('heading', { name: 'User tidak ditemukan' })).toBeVisible();
    await page.getByLabel('Cari user').fill(String(id));
    await page.getByRole('button', { name: `Edit ${name}`, exact: true }).click();
    await expect(page.getByLabel('ID user')).toBeDisabled(); await page.getByLabel('Nama lengkap').fill(`${name} Edit`); await page.getByLabel('Umur', { exact: true }).fill('');
    await page.getByRole('button', { name: 'Simpan perubahan' }).click();
    await expect(page.getByText(`${name} Edit`, { exact: true })).toBeVisible();
    expect(await (await request.get(`/api/users/${id}`)).json()).toMatchObject({ nama: `${name} Edit`, umur: null, saldo: 25000.75 });
    await page.getByLabel('ID user').fill(String(otherId)); await page.getByLabel('Nama lengkap').fill('Duplikat email'); await page.getByLabel('Alamat email').fill(`ui-${id}@example.com`);
    await page.getByRole('button', { name: '+ Tambah user', exact: true }).click(); await expect(page.getByRole('status')).toHaveText('Email sudah digunakan.');
    await page.getByRole('button', { name: `Hapus ${name} Edit`, exact: true }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Batal', exact: true }).click(); await expect(page.getByText(`${name} Edit`, { exact: true })).toBeVisible();
    await page.getByRole('button', { name: `Hapus ${name} Edit`, exact: true }).click(); await page.getByRole('dialog').getByRole('button', { name: 'Hapus user' }).click();
    await expect(page.getByRole('status')).toHaveText('User berhasil dihapus.'); await expect(page.getByText(`${name} Edit`, { exact: true })).toHaveCount(0);
    await page.getByLabel('Cari user').fill(''); await page.screenshot({ path: 'test-results/desktop.png', fullPage: true }); expect(errors).toEqual([]);
  } finally { await request.delete(`/api/users/${id}`); await request.delete(`/api/users/${otherId}`); }
});

test('UI mobile: form dan tabel bisa diakses tanpa overflow halaman', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/');
  await expect(page.locator('#connection')).toContainText('Database terhubung');
  await expect(page.getByRole('heading', { name: 'Manajemen user.' })).toBeVisible();
  await expect(page.getByLabel('Nama lengkap')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
  await page.screenshot({ path: 'test-results/mobile.png', fullPage: true });
});
