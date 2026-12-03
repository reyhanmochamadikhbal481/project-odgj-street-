// QA halaman customer: CSP bersih, gambar menu tampil, tombol cart berfungsi
export default async function run(page, ui) {
  const consoleIssues = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error' || msg.type() === 'warning') {
      consoleIssues.push({ type: msg.type(), t: msg.text().slice(0, 160) });
    }
  });

  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => {
    const g = document.getElementById('menuGrid');
    return g && g.children.length > 0;
  }, { timeout: 15000 });
  await page.waitForTimeout(1200);

  const results = {};

  // 1. Kartu menu tampil + gambar termuat
  results.menuCards = await page.evaluate(() => {
    const imgs = [...document.querySelectorAll('#menuGrid .menu-item img')];
    return {
      total: document.querySelectorAll('#menuGrid .menu-item').length,
      imgs: imgs.length,
      loaded: imgs.filter(i => i.complete && i.naturalWidth > 0).length,
    };
  });

  // 2. Klik tambah → modal opsi muncul → konfirmasi
  await page.locator('#menuGrid .add-btn').first().click();
  await page.waitForTimeout(700);
  results.optionModalOpen = await page.evaluate(() =>
    [...document.querySelectorAll('.modal.open, [id*=option]')].some(m => m.classList.contains('open'))
  );
  await page.click('#confirmOption');
  await page.waitForTimeout(700);

  // 3. Buka keranjang
  await page.click('#openCart');
  await page.waitForTimeout(600);
  results.drawerOpen = await page.evaluate(() => document.getElementById('drawer').classList.contains('open'));
  results.cartRows = await page.evaluate(() => document.querySelectorAll('#cartBody .cart-row').length);

  // 4. Klik tombol + (inline onclick — dulu diblokir CSP)
  results.qtyBefore = await page.evaluate(() => document.querySelector('.qty-num')?.textContent);
  const plusBtn = page.locator('#cartBody .qty-ctrl button[aria-label="Tambah"]');
  if (await plusBtn.count()) {
    await plusBtn.click();
    await page.waitForTimeout(500);
    results.qtyAfter = await page.evaluate(() => document.querySelector('.qty-num')?.textContent);
    results.plusWorks = results.qtyBefore !== results.qtyAfter;
  }

  // 5. Tombol − juga harus berfungsi
  const minusBtn = page.locator('#cartBody .qty-ctrl button[aria-label="Kurangi"]');
  if (await minusBtn.count()) {
    await minusBtn.click();
    await page.waitForTimeout(500);
    results.qtyAfterMinus = await page.evaluate(() => document.querySelector('.qty-num')?.textContent);
    results.minusWorks = results.qtyAfter !== results.qtyAfterMinus;
  }

  await page.screenshot({ path: 'qa-customer-cart.png' });
  results.consoleIssues = consoleIssues;
  return results;
}
