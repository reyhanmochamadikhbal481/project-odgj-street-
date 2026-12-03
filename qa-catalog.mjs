// Verifikasi bersih: reset localStorage dulu, baru screenshot katalog
export default async function run(page, ui) {
  // Bersihkan state tersimpan (cart dll) sebelum load aplikasi
  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => { localStorage.clear(); });
  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });

  await page.waitForFunction(() => {
    const g = document.getElementById('menuGrid');
    return g && g.children.length > 0;
  }, { timeout: 15000 });

  // Pastikan drawer tertutup & scroll ke katalog
  await page.evaluate(() => {
    document.getElementById('drawer').classList.remove('open');
    document.getElementById('menu').scrollIntoView({ block: 'start' });
  });
  await page.waitForTimeout(2500);

  const state = await page.evaluate(async () => {
    const imgs = [...document.querySelectorAll('#menuGrid img')];
    await Promise.all(imgs.map(i => i.complete ? Promise.resolve() : new Promise(r => { i.onload = i.onerror = r; })));
    return {
      scrollY: Math.round(window.scrollY),
      drawerOpen: document.getElementById('drawer').classList.contains('open'),
      cartCount: document.getElementById('cartCount')?.textContent,
      total: imgs.length,
      loaded: imgs.filter(i => i.complete && i.naturalWidth > 0).length,
      broken: imgs.filter(i => i.complete && i.naturalWidth === 0).length,
      menuTop: Math.round(document.getElementById('menu').getBoundingClientRect().top),
    };
  });

  await page.waitForTimeout(500);
  await page.screenshot({ path: 'qa-catalog-final.png' });
  return state;
}
