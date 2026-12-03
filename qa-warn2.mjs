// Kapan warning muncul: saat load saja atau saat buka modal?
export default async function run(page, ui) {
  const log = [];
  page.on('console', (msg) => {
    const t = msg.text();
    if (t.includes('specified value')) log.push({ at: 'console', t: t.slice(0, 120) });
  });

  // Navigasi ulang supaya semua pesan sejak awal load terekam
  await page.goto('http://localhost:3000/admin.html', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  const afterLoad = log.length;

  await page.waitForSelector('#loginEmail', { timeout: 15000 });
  await page.fill('#loginEmail', 'owner@odgj.com');
  await page.fill('#loginPassword', 'odgj12345');
  await page.locator('button[type="submit"]').first().click();
  await page.waitForFunction(() => {
    const el = document.getElementById('menuNav');
    return el && el.offsetParent !== null;
  }, { timeout: 15000 });
  await page.waitForTimeout(2500);
  const afterLogin = log.length;

  await page.click('#menuNav');
  await page.waitForTimeout(800);
  const afterMenuView = log.length;

  const editBtn = await page.locator('#menuBoard button:has-text("Edit")').first();
  await editBtn.click();
  await page.waitForTimeout(1000);
  const afterEdit = log.length;

  // Cek kategori di select
  const catInfo = await page.evaluate(() => {
    const sel = document.getElementById('menuCategory');
    return { options: [...sel.options].map(o => ({ v: o.value, t: o.text })) };
  });

  return { afterLoad, afterLogin, afterMenuView, afterEdit, catInfo, log };
}
